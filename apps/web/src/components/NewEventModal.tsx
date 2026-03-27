'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { X, Calendar, Clock, MapPin, AlignLeft, Tag, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface NewEventModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const EVENT_TYPES = [
  { id: 'general', label: 'Général' },
  { id: 'academic', label: 'Académique' },
  { id: 'club', label: 'Club' },
  { id: 'social', label: 'Social' },
]

export default function NewEventModal({ isOpen, onClose, onSuccess }: NewEventModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    start_time: '12:00',
    end_date: '',
    end_time: '14:00',
    location: '',
    type: 'general'
  })

  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Non autorisé")

      // Format ISO strings
      const startDateTime = new Date(`${formData.start_date}T${formData.start_time}:00`).toISOString()
      const endDateTime = new Date(`${formData.end_date}T${formData.end_time}:00`).toISOString()

      const { error } = await supabase.from('events').insert([
        {
          title: formData.title,
          description: formData.description,
          start_date: startDateTime,
          end_date: endDateTime,
          location: formData.location,
          type: formData.type,
          // club_id: null pour l'instant (à lier si l'utilisateur représente un club)
        }
      ])

      if (error) throw error

      toast.success("Événement créé avec succès !")
      onSuccess()
      onClose()
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la création")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            Créer un événement
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Tag className="w-3 h-3" /> Titre
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Ex: Hackathon annuel, Soirée d'intégration..."
              />
            </div>

            {/* Type & Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  {EVENT_TYPES.map(t => <option key={t.id} value={t.id} className="bg-slate-900">{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Lieu
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  placeholder="Amphi A, En ligne..."
                />
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4 border border-white/5 rounded-2xl p-4 bg-white/[0.02]">
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Calendar className="w-3 h-3" /> Début
                </label>
                <input
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={e => setFormData({ ...formData, start_date: e.target.value, end_date: e.target.value })}
                  className="w-full px-3 py-2 mb-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
                />
                <input
                  type="time"
                  required
                  value={formData.start_time}
                  onChange={e => setFormData({ ...formData, start_time: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Fin
                </label>
                <input
                  type="date"
                  required
                  value={formData.end_date}
                  onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full px-3 py-2 mb-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
                />
                <input
                  type="time"
                  required
                  value={formData.end_time}
                  onChange={e => setFormData({ ...formData, end_time: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2 flex items-center gap-2">
                <AlignLeft className="w-3 h-3" /> Description
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                placeholder="Détails supplémentaires..."
              />
            </div>
            
          </div>

          <div className="pt-4 flex gap-3">
             <button
               type="button"
               onClick={onClose}
               className="flex-1 px-4 py-3 rounded-xl font-bold text-white border border-white/10 hover:bg-white/5 transition-all"
               disabled={loading}
             >
               Annuler
             </button>
             <button
               type="submit"
               disabled={loading}
               className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all flex justify-center items-center"
             >
               {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Créer l\'événement'}
             </button>
          </div>
        </form>
      </div>
    </div>
  )
}
