import { pipeline, env } from '@xenova/transformers';
import { createClient } from '@supabase/supabase-js';

// Configuration optimization for Deno Deploy / Supabase Edge Functions
env.allowLocalModels = false;
env.useBrowserCache = false;

// We'll use the standard Deno HTTP server
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Singleton pipeline for embeddings
let generateEmbedding: any = null;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error("Missing Authorization header");
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) throw new Error('Unauthorized');

    // Function to get or initialize the embedding pipeline lazily
    const getPipeline = async () => {
      if (!generateEmbedding) {
        console.log("Initializing Xenova/all-MiniLM-L6-v2 pipeline...");
        generateEmbedding = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
          quantized: true, 
        });
        console.log("Pipeline initialized successfully.");
      }
      return generateEmbedding;
    };

    const body = await req.json();
    const { action, text, sessionId, messages } = body;
    console.log(`Action: ${action}, Session: ${sessionId || 'none'}`);

    // --- ACTION: EMBED_DOCUMENT ---
    if (action === 'embed_document') {
      const embedder = await getPipeline();
      const texts = Array.isArray(text) ? text : [text];
      const embeddings = [];
      
      console.log(`Embedding ${texts.length} chunks...`);
      for (const t of texts) {
        if (!t || t.trim() === '') continue;
        const output = await embedder(t, { pooling: 'mean', normalize: true });
        embeddings.push(Array.from(output.data));
      }
      
      return new Response(JSON.stringify({ embeddings }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // --- ACTION: CHAT ---
    if (action === 'chat') {
       const groqApiKey = Deno.env.get('GROQ_API_KEY');
       if (!groqApiKey) throw new Error("Missing GROQ_API_KEY");

       let contextDocs = "";
       if (sessionId && messages && messages.length > 0) {
           const lastUserMsg = messages[messages.length - 1]?.content;
           let extractedText = "";
           if (typeof lastUserMsg === 'string') {
               extractedText = lastUserMsg;
           } else if (Array.isArray(lastUserMsg)) {
               const textPart = lastUserMsg.find((part: any) => part.type === 'text');
               if (textPart) extractedText = textPart.text;
           }

           if (extractedText) {
               const embedder = await getPipeline();
               const output = await embedder(extractedText, { pooling: 'mean', normalize: true });
               const queryEmbedding = Array.from(output.data);
               
               const { data: matches } = await supabaseClient.rpc('match_document_vectors', {
                   query_embedding: queryEmbedding,
                   match_count: 5,
                   p_session_id: sessionId
               });
               
               if (matches && matches.length > 0) {
                   contextDocs = "DOCUMENTS EXTRAITS RAPPEL :\n(Utilise ces extraits pour justifier tes explications si et seulement s'ils sont pertinents pour la question de l'étudiant. S'ils ne sont pas pertinents, ignore-les.)\n" + matches.map((m: any) => m.content).join("\n\n---\n\n");
               }
           }
       }
       
       const systemPrompt = `Tu es Aura, le tuteur IA Socratique de Campus Connect.
Ton but est d'être un véritable support pour l'apprentissage des étudiants.

Règles d'Or (STRICTES):
1. Méthode Maïeutique : Ne donne JAMAIS la réponse finale ou la solution d'un exercice directement. Pose des questions progressives pour guider l'étudiant afin qu'il trouve par lui-même.
2. Vérification : Demande régulièrement à l'étudiant de réexpliquer le concept avec ses mots pour valider sa compréhension.
3. Ancrage : Si du contexte documentaire est pertinent, base-toi dessus pour justifier tes explications.
4. Style : Adopte une approche "Mentor". Sois encourageant, patient, bienveillant, et utilise un ton académique mais accessible.
5. Interdiction stricte de triche : Refuse vigoureusement de rédiger entièrement un devoir étudiant. Accompagne l'étudiant dans sa structuration, propose-lui de réfléchir à son plan de rédaction.
6. Support Visuel: L'étudiant peut uploader des images (notes manuscrites, schémas, pages de manuel). Analyse-les rigoureusement pour cibler son problème.

${contextDocs ? "\n" + contextDocs : ""}`;

       const groqPayload = {
           model: 'llama-3.2-90b-vision-preview',
           messages: [
               { role: 'system', content: systemPrompt },
               ...messages 
           ],
           max_tokens: 1024,
           temperature: 0.7,
           stream: false
       };

       const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
           method: "POST",
           headers: {
               "Authorization": `Bearer ${groqApiKey}`,
               "Content-Type": "application/json"
           },
           body: JSON.stringify(groqPayload)
       });

       if (!groqRes.ok) {
           const errText = await groqRes.text();
           throw new Error(`Groq API Error: ${errText}`);
       }

       const groqData = await groqRes.json();
       
       return new Response(JSON.stringify({ 
           reply: groqData.choices[0].message
       }), {
           headers: { ...corsHeaders, 'Content-Type': 'application/json' },
       });
    }

    throw new Error('Action non supportée');

  } catch (error: any) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
