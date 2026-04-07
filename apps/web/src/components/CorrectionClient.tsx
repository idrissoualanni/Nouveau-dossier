'use client'

import { useState } from 'react'
import { 
  Sparkles, Send, Loader2, CheckCircle2, 
  AlertCircle, BookOpen, Calculator, Code,
  Binary, FileSearch, TrendingUp
} from 'lucide-react'

export default function CorrectionClient() {
  const [subject, setSubject] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [scanning, setScanning] = useState(false)

  const handleCorrect = async () => {
    if (!answer) return
    setLoading(true)
    setScanning(true)
    
    // Simulation d'analyse (3 secondes)
    await new Promise(resolve => setTimeout(resolve, 3000))
    setScanning(false)

    // Logique de simulation de correction (Mock AI)
    const score = Math.floor(Math.random() * (18 - 12 + 1) + 12) // Note entre 12 et 18
    
    setResult({
      score: score,
      status: score >= 15 ? 'Excellent' : 'Bon travail',
      strengths: [
        'Structure logique bien définie',
        'Vocabulaire technique approprié',
        'Démonstration claire du concept'
      ],
      improvements: [
        'Préciser les sources ou références citées',
        'Approfondir la conclusion pour ouvrir sur le sujet suivant',
        'Attention à quelques fautes de syntaxe mineures'
      ],
      suggestion: "Votre travail montre une solide compréhension des bases. Pour atteindre 20/20, essayez de lier les théories à des cas pratiques du campus."
    })
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex flex-col items-center text-center mb-12">
        <div className="w-16 h-16 rounded-3xl bg-primary/20 flex items-center justify-center mb-6 ring-1 ring-primary/40 shadow-2xl shadow-primary/20">
          <Sparkles className="w-8 h-8 text-primary/90" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">Agent de Correction <span className="text-primary italic">Pro</span></h1>
        <p className="text-muted-foreground max-w-xl leading-relaxed">
          Soumettez vos exercices, codes ou rédactions. Notre intelligence artificielle autonome analyse votre travail et vous guide vers l'excellence.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Input Section */}
        <div className="md:col-span-3 space-y-6">
          <div className="p-6 rounded-[2.5rem] bg-muted/30 border border-white/5 shadow-2xl backdrop-blur-sm">
            <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 mb-4 px-2">Sujet / Consigne</label>
            <input 
              type="text"
              placeholder="Ex: Analyse de la structure de données en Java..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-white/10 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all mb-6"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 mb-4 px-2">Votre Réponse</label>
            <textarea 
              placeholder="Collez votre texte ou votre code ici..."
              className="w-full bg-white/5 border border-white/10 rounded-3xl px-6 py-4 text-white placeholder-white/10 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all min-h-[300px] font-mono text-sm leading-relaxed"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            <button 
              onClick={handleCorrect}
              disabled={loading || !answer}
              className="w-full mt-6 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Correction en cours...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Lancer la Correction
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="md:col-span-2">
          {scanning ? (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 border-dashed animate-pulse relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent animate-scan z-0" />
               <FileSearch className="w-12 h-12 text-primary/60 mb-4 animate-bounce" />
               <p className="text-primary/60 text-xs font-black uppercase tracking-widest text-center">Analyse des structures logiques...</p>
            </div>
          ) : result ? (
            <div className="space-y-6 animate-fade-in-up">
              {/* Score Card */}
              <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-primary/20 to-indigo-900/20 border border-primary/20 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-[-20%] right-[-20%] w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
                <div className="relative z-10 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-2">Note Estimée</p>
                  <div className="text-6xl font-black text-white mb-2">{result.score}<span className="text-2xl text-muted-foreground/50">/20</span></div>
                  <div className="inline-flex px-3 py-1 rounded-lg bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
                    {result.status}
                  </div>
                </div>
              </div>

              {/* Strengths */}
              <div className="p-6 rounded-[2.5rem] bg-muted/30 border border-white/5">
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Points Forts</h3>
                </div>
                <ul className="space-y-3">
                  {result.strengths.map((s: string, i: number) => (
                    <li key={i} className="flex gap-2 text-xs text-muted-foreground leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/60 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Improvements */}
              <div className="p-6 rounded-[2.5rem] bg-muted/30 border border-white/5">
                <div className="flex items-center gap-3 mb-4">
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">Axes d'Amélioration</h3>
                </div>
                <ul className="space-y-3">
                  {result.improvements.map((s: string, i: number) => (
                    <li key={i} className="flex gap-2 text-xs text-muted-foreground leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400/60 mt-1.5 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pro Suggestion */}
              <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 italic text-[11px] text-muted-foreground leading-relaxed">
                <Sparkles className="w-4 h-4 text-primary/60 mb-2 not-italic" />
                "{result.suggestion}"
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white/[0.02] rounded-[2.5rem] border border-white/5 border-dashed">
               <BookOpen className="w-12 h-12 text-white/5 mb-4" />
               <p className="text-muted-foreground/50 text-[10px] font-black uppercase tracking-widest text-center">En attente de soumission...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
