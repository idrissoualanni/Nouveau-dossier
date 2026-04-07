'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Calendar, Clock, MapPin, AlignLeft, Tag, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-muted/30 border-white/10 text-white rounded-[2rem]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Créer un événement
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4 text-white">
          <div className="space-y-4">
            {/* Titre */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Tag className="w-3 h-3" /> Titre
              </Label>
              <Input
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="bg-white/5 border-white/10 focus:ring-primary/50"
                placeholder="Ex: Hackathon annuel, Soirée d'intégration..."
              />
            </div>

            {/* Type & Lieu */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Type</Label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {EVENT_TYPES.map(t => <option key={t.id} value={t.id} className="bg-muted/30">{t.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Lieu
                </Label>
                <Input
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="bg-white/5 border-white/10 focus:ring-primary/50"
                  placeholder="Amphi A, En ligne..."
                />
              </div>
            </div>

            {/* Date & Heure */}
            <div className="grid grid-cols-2 gap-4 border border-white/5 rounded-2xl p-4 bg-white/[0.02]">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-3 h-3" /> Début
                </Label>
                <Input
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={e => setFormData({ ...formData, start_date: e.target.value, end_date: e.target.value })}
                  className="bg-white/5 border-white/10 [color-scheme:dark]"
                />
                <Input
                  type="time"
                  required
                  value={formData.start_time}
                  onChange={e => setFormData({ ...formData, start_time: e.target.value })}
                  className="bg-white/5 border-white/10 [color-scheme:dark]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Fin
                </Label>
                <Input
                  type="date"
                  required
                  value={formData.end_date}
                  onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                  className="bg-white/5 border-white/10 [color-scheme:dark]"
                />
                <Input
                  type="time"
                  required
                  value={formData.end_time}
                  onChange={e => setFormData({ ...formData, end_time: e.target.value })}
                  className="bg-white/5 border-white/10 [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <AlignLeft className="w-3 h-3" /> Description
              </Label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none text-sm"
                placeholder="Détails supplémentaires..."
              />
            </div>
          </div>

          <DialogFooter className="gap-3 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-white/10 hover:bg-white/5 text-white"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Créer l\'événement'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

