const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// @ts-ignore — Deno global
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // @ts-ignore
    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) throw new Error('GROQ_API_KEY non configuré dans les secrets Supabase');

    const body = await req.json();
    const { action, messages } = body;

    if (action !== 'chat') {
      // embed_document: nothing to do without heavy ML, just acknowledge
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // --- CHAT ---
    const systemPrompt = `Tu es Auras, le tuteur IA de Campus Connect pour les étudiants.
Tu es bienveillant, patient, encourageant et pédagogique.

Règles :
- Guide par des questions progressives (méthode socratique), ne donne pas la réponse directement.
- Sois clair, structuré, utilise des exemples concrets adaptés au contexte africain.
- Si l'étudiant envoie une image, analyse-la rigoureusement.
- Refuse de rédiger les devoirs à la place de l'étudiant.
- Réponds toujours en français.`;

    const hasImage = Array.isArray(messages) && messages.some((m: any) =>
      Array.isArray(m.content) && m.content.some((c: any) => c.type === 'image_url')
    );

    const model = hasImage ? 'llama-3.2-11b-vision-preview' : 'llama-3.3-70b-versatile';

    const cleanedMessages = (messages ?? []).map((m: any, idx: number) => {
      if (!Array.isArray(m.content)) return m;
      // For vision: keep last message as-is, strip images from older ones
      if (hasImage && idx === messages.length - 1) return m;
      const textOnly = m.content.filter((c: any) => c.type === 'text').map((c: any) => c.text).join(' ');
      return { ...m, content: textOnly || '...' };
    });

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: systemPrompt }, ...cleanedMessages],
        max_tokens: 1024,
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      throw new Error(`Groq ${groqRes.status}: ${errText.substring(0, 300)}`);
    }

    const groqData = await groqRes.json();
    const reply = groqData.choices?.[0]?.message;
    if (!reply) throw new Error('Réponse vide de Groq');

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('ai-tutor error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
