'use client'

import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Send, Image as ImageIcon, Loader2, Bot, Trash2, PlusCircle, LogIn, Menu, X } from 'lucide-react';
import { toast } from 'sonner';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string | { type: string, text?: string, image_url?: { url: string } }[];
  displayContent?: string; // Pour les messages multimodaux
}

interface ChatSession {
  id: string;
  title: string;
  last_used_at: string;
}

export default function StudyAssistant() {
  const [session, setSession] = useState<any>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        loadSessions(session.user.id);
      }
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const loadSessions = async (userId: string) => {
    const { data } = await supabase
      .from('ai_study_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('last_used_at', { ascending: false });
    
    if (data && data.length > 0) {
      setChatSessions(data);
      setActiveSessionId(data[0].id);
      loadMessages(data[0].id);
    } else {
      createNewSession(userId);
    }
  };

  const createNewSession = async (userId: string) => {
    const { data } = await supabase
      .from('ai_study_sessions')
      .insert({ user_id: userId, title: 'Nouvelle révision' })
      .select()
      .single();
    if (data) {
      setChatSessions([data, ...chatSessions]);
      setActiveSessionId(data.id);
      setMessages([{
        role: 'assistant',
        content: "Bonjour ! Je suis Auras, votre tuteur IA. Que souhaitez-vous réviser aujourd'hui ? Vous pouvez me poser une question ou m'envoyer un document (image, pdf)."
      }]);
    }
  };

  const loadMessages = async (sessionId: string) => {
    const { data } = await supabase
      .from('ai_study_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    
    if (data) {
      // Formatter pour le chat
      const formatted = data.map(m => {
        let content = m.content;
        try { content = JSON.parse(m.content); } catch (e) { /* is string */ }
        return { role: m.role as 'user'|'assistant', content, displayContent: typeof content === 'string' ? content : 'Message multimodal' };
      });
      if (formatted.length === 0) {
          const firstMsg = "Bonjour ! Je suis Auras, votre tuteur IA. Que souhaitez-vous réviser aujourd'hui ?"
          formatted.push({
            role: 'assistant',
            content: firstMsg,
            displayContent: firstMsg
          });
      }
      setMessages(formatted);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setSelectedImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
        setUploadedDocName(file.name);
        try {
            setIsTyping(true);
            const pdfjs = await import('pdfjs-dist');
            // @ts-ignore - resolve worker path
            pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
            
            let fullText = "";
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                const text = content.items.map((item: any) => item.str).join(' ');
                fullText += `\n--- Page ${i} ---\n` + text;
            }

            // Envoi du texte extrait à la fonction
            const { error: embedErr } = await supabase.functions.invoke('ai-tutor', {
               body: {
                 action: 'embed_document',
                 sessionId: activeSessionId,
                 text: fullText.substring(0, 15000)
               }
            });

            if (!embedErr) {
               toast.success(`Document "${file.name}" prêt ! Demandez-moi de l'expliquer.`);
            }
        } catch (error) {
            console.error("PDF Parse error", error);
            alert("Erreur de lecture du PDF. Assurez-vous d'utiliser un PDF textuel.");
        } finally {
            setIsTyping(false);
            setUploadedDocName(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    }
  };

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && !selectedImage) || !activeSessionId || !session) return;

    let newMessage: ChatMessage;
    let savedContent: any = inputValue;

    if (selectedImage) {
        newMessage = {
            role: 'user',
            content: [
                { type: 'text', text: inputValue || "Peux-tu m'expliquer cette image ?" },
                { type: 'image_url', image_url: { url: selectedImage } }
            ],
            displayContent: inputValue || "Document image"
        };
        savedContent = JSON.stringify(newMessage.content);
    } else {
        newMessage = { role: 'user', content: inputValue, displayContent: inputValue };
    }

    setMessages([...messages, newMessage]);
    setInputValue('');
    setSelectedImage(null);
    setIsTyping(true);

    try {
        // Save user message to DB
        await supabase.from('ai_study_messages').insert({
            session_id: activeSessionId,
            role: 'user',
            content: savedContent
        });

        // Update Session Title if it's the first real query
        if (messages.length <= 1 && inputValue) {
            await supabase.from('ai_study_sessions')
              .update({ title: inputValue.substring(0, 30) + "..." })
              .eq('id', activeSessionId);
            setChatSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, title: inputValue.substring(0, 30) } : s));
        }

        // Prepare context for Groq
        const contextMessages = messages.filter(m => m.role !== 'system').map(m => ({
            role: m.role,
            content: m.content
        })).slice(-8); // Keep last 8 interactions
        contextMessages.push({ role: 'user', content: newMessage.content });

        // Use supabase.functions.invoke() — handles auth automatically
        const { data, error: fnError } = await supabase.functions.invoke('ai-tutor', {
            body: {
                action: 'chat',
                sessionId: activeSessionId,
                messages: contextMessages
            }
        });

        if (fnError) throw new Error(fnError.message || 'Erreur fonction');
        if (data?.error) throw new Error(data.error);
        if (!data?.reply) throw new Error('Réponse vide');

        const assistantReplyContent = data.reply?.content ?? data.reply;

        const assistantMsg: ChatMessage = { role: 'assistant', content: assistantReplyContent, displayContent: assistantReplyContent };
        setMessages(prev => [...prev, assistantMsg]);

        // Save reply to DB
        await supabase.from('ai_study_messages').insert({
            session_id: activeSessionId,
            role: 'assistant',
            content: assistantReplyContent
        });
        
    } catch (e: any) {
        console.error("Auras error:", e.message);
        const errMsg: ChatMessage = {
          role: 'assistant',
          content: `⚠️ Erreur : ${e.message}`,
          displayContent: `⚠️ Erreur : ${e.message}`
        };
        setMessages(prev => [...prev, errMsg]);
    } finally {
        setIsTyping(false);
    }
  };

  if (!session) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-background">
             <div className="text-center">
                <Bot className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
                <h1 className="text-2xl font-black text-white mb-2">Auras - Tuteur IA</h1>
                <p className="text-muted-foreground mb-6">Vous devez être connecté pour accéder au tutorat IA.</p>
                <a href="/login" className="px-6 py-3 bg-blue-500 text-white rounded-xl font-bold flex items-center gap-2 mx-auto justify-center w-fit">
                    <LogIn className="w-5 h-5" /> Se Connecter
                </a>
             </div>
          </div>
      );
  }

  return (
    <div className="h-[calc(100vh-var(--topbar-height))] md:h-screen flex bg-background overflow-hidden">
        {/* Overlay mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sessions sidebar */}
        <div className={`
          fixed md:relative inset-y-0 left-0 z-40
          w-64 border-r border-white/10 flex flex-col bg-background
          transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
            <div className="p-4 border-b border-white/10 flex justify-between items-center">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-primary"/> Auras — Historique
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => createNewSession(session.user.id)}
                    aria-label="Nouvelle session"
                    className="p-2 hover:bg-white/10 rounded-lg text-foreground/70 transition-colors"
                  >
                    <PlusCircle className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Fermer"
                    className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground transition-colors md:hidden"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-hide p-3 space-y-1">
                {chatSessions.map(sess => (
                    <button
                        key={sess.id}
                        onClick={() => { setActiveSessionId(sess.id); loadMessages(sess.id); setSidebarOpen(false); }}
                        className={`w-full text-left p-3 rounded-xl text-sm font-medium transition-all truncate ${activeSessionId === sess.id ? 'bg-primary/10 text-white border border-primary/20' : 'text-muted-foreground hover:bg-muted/50 hover:text-white'}`}
                    >
                        {sess.title}
                    </button>
                ))}
            </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
            {/* Mobile header bar */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border md:hidden">
              <button
                onClick={() => setSidebarOpen(true)}
                aria-label="Ouvrir l'historique"
                className="p-2 rounded-xl text-muted-foreground hover:text-white hover:bg-muted/60 transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Bot className="w-4 h-4 text-primary" /> Auras
              </span>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-hide p-4 md:p-8 space-y-6">
                {messages.map((m, i) => (
                    <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {m.role === 'assistant' && (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                        )}
                        <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-4 ${m.role === 'user' ? 'bg-white/10 backdrop-blur-md text-white rounded-tr-sm border border-white/10' : 'bg-[#0f172a] text-slate-200 border border-indigo-500/20 rounded-tl-sm shadow-xl'}`}>
                            {m.role === 'user' && typeof m.content !== 'string' && (
                                <div className="mb-2">
                                    {(m.content as any[]).find(c => c.type === 'image_url') && (
                                        <img src={(m.content as any[]).find(c => c.type === 'image_url').image_url.url} className="max-h-48 rounded-lg mb-2 border border-white/20" alt="uploaded"/>
                                    )}
                                </div>
                            )}
                            <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{m.displayContent || (typeof m.content === 'string' ? m.content : "Document fourni.")}</p>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex gap-4 justify-start">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4 text-white animate-pulse" />
                        </div>
                        <div className="bg-[#0f172a] border border-indigo-500/20 rounded-2xl rounded-tl-sm p-4 flex gap-1 items-center">
                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 bg-gradient-to-t from-[#020617] to-[#020617]/0">
                <div className="max-w-4xl mx-auto">
                    {selectedImage && (
                        <div className="mb-3 relative inline-block">
                            <img src={selectedImage} alt="Preview" className="h-20 rounded-xl border-2 border-indigo-500 shadow-lg object-cover" />
                            <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-red-500 p-1 rounded-full text-white shadow-md hover:scale-110 transition-transform">
                                <Trash2 className="w-3 h-3" />
                            </button>
                        </div>
                    )}
                    {uploadedDocName && (
                        <div className="mb-3 inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-4 py-2 rounded-lg text-sm border border-indigo-500/30">
                            <Loader2 className="w-4 h-4 animate-spin" /> Vectorisation de {uploadedDocName}...
                        </div>
                    )}

                    <div className="relative flex items-center bg-[#0f172a] rounded-2xl border border-white/10 shadow-2xl focus-within:border-indigo-500/50 focus-within:ring-2 ring-indigo-500/20 transition-all p-1">
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*,.pdf" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="p-3 text-muted-foreground hover:text-blue-400 hover:bg-white/5 rounded-xl transition-colors">
                            <ImageIcon className="w-5 h-5" />
                        </button>
                        <textarea
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                            placeholder="Posez votre question ou uploadez un document..."
                            className="flex-1 bg-transparent text-white placeholder-white/30 resize-none outline-none py-3 px-2 max-h-32 min-h-[44px] scrollbar-hide"
                            rows={1}
                        />
                        <button 
                            onClick={handleSendMessage}
                            disabled={isTyping || (!inputValue.trim() && !selectedImage)}
                            className="p-3 bg-blue-600 hover:bg-blue-500 disabled:bg-muted/50 disabled:text-muted-foreground/70 text-white rounded-xl transition-colors m-1 shadow-lg shadow-indigo-600/20"
                        >
                            <Send className="w-5 h-5 ml-0.5" />
                        </button>
                    </div>
                    <div className="text-center mt-2">
                         <span className="text-[10px] text-muted-foreground/70 uppercase tracking-widest font-black">Auras by Campus Connect • Llama 3.2 90B Vision</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}
