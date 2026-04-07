'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { X, Send, Loader2, CheckCircle2 } from 'lucide-react'

interface HelpRequestModalProps {
  projectId: string
  projectTitle: string
  authorId: string
  onClose: () => void
}

export default function HelpRequestModal({ projectId, projectTitle, authorId, onClose }: HelpRequestModalProps) {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      // Insert Help Request
      const { error: requestError } = await supabase
        .from('help_requests')
        .insert({
          project_id: projectId,
          from_user_id: user.id,
          message,
          status: 'pending'
        })

      if (requestError) throw requestError

      // Notify Author
      await supabase.from('notifications').insert({
        user_id: authorId,
        title: 'Nouvelle proposition d\'aide !',
        content: `Un étudiant souhaite vous aider sur votre projet "${projectTitle}".`,
        type: 'info',
        link: `/messages` // Or a specific help requests page if it exists
      })

      setSuccess(true)
      setTimeout(onClose, 2000)
    } catch (err) {
      console.error('Error sending help request:', err)
      alert('Erreur lors de l\'envoi de la demande.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-muted/30 border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-zoom-in">
        
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
          <div>
            <h3 className="text-xl font-bold text-white">Proposer votre aide</h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-1">Projet : {projectTitle}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            <div className="py-12 flex flex-col items-center justify-center text-center animate-fade-in-up">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h4 className="text-lg font-bold text-white">Demande envoyée !</h4>
              <p className="text-sm text-muted-foreground mt-2">L'auteur a été notifié de votre proposition.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-muted-foreground/70 uppercase tracking-widest">Votre Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Décrivez comment vous souhaitez aider ou vos compétences pour ce projet..."
                  className="w-full px-5 py-4 rounded-2xl bg-muted/30 border border-white/10 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none transition-all"
                />
              </div>

              <button
                disabled={loading || !message}
                type="submit"
                className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-black uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Envoyer la proposition</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

