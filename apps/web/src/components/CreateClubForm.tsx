'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Users, Upload, X, Loader2, CheckCircle2, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function CreateClubForm() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [logo, setLogo] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    university: '',
    description: '',
    allow_events: true
  })

  const supabase = createClient()
  const router = useRouter()

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setLogo(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const sanitizeFilename = (name: string) => {
      return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9.-]/g, '_')
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      let logoUrl = null

      if (logo) {
        const sanitizedName = sanitizeFilename(logo.name)
        const fileExt = sanitizedName.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`
        const filePath = `club-logos/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('club-media')
          .upload(filePath, logo)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('club-media')
          .getPublicUrl(filePath)
        
        logoUrl = publicUrl
      }

      // Create club
      const { error } = await supabase
        .from('clubs')
        .insert({
          name: formData.name,
          university: formData.university,
          description: formData.description,
          avatar_url: logoUrl,
          created_by: user.id,
          status: 'pending', // Admin must approve
          allow_events: formData.allow_events
        })

      if (error) throw error

      setSuccess(true)
      setTimeout(() => router.push('/clubs'), 2000)
    } catch (err) {
      console.error('Error creating club:', err)
      alert('Erreur lors de la création du club. L\'administration a été notifiée.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-primary/90" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Demande envoyée !</h2>
        <p className="text-white/40 text-center max-w-xs">Ton club a été créé avec le statut "En attente". Un administrateur va le valider prochainement.</p>
        <p className="text-blue-400 text-sm mt-4">Redirection...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <Link href="/clubs" className="inline-flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors group">
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Retour aux Clubs</span>
      </Link>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 flex items-center justify-center">
            <Users className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Créer un Club</h1>
            <p className="text-sm text-white/40">Fais vibrer ton campus avec tes projets.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Logo Upload */}
          <div className="space-y-4">
            <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Logo du Club</label>
            <div className="flex items-center gap-6">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-slate-900 border border-white/10 group">
                {preview ? (
                  <Image src={preview} alt="Logo Preview" fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/10">
                    <Users className="w-8 h-8" />
                  </div>
                )}
                {preview && (
                  <button 
                    type="button"
                    onClick={() => { setLogo(null); setPreview(null) }}
                    className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                )}
              </div>
              <label className="px-5 py-2.5 rounded-xl bg-white/5 text-white text-sm font-medium hover:bg-white/10 border border-white/10 cursor-pointer transition-all">
                Choisir un logo
                <input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Nom du Club</label>
              <input
                required
                type="text"
                placeholder="Ex: Club Robotique, BDE Eco..."
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-5 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            {/* University */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Université / Campus</label>
              <input
                required
                type="text"
                placeholder="Ex: UCAD, ESATIC, INP-HB..."
                value={formData.university}
                onChange={e => setFormData({...formData, university: e.target.value})}
                className="w-full px-5 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Objectifs & Description</label>
            <textarea
              required
              rows={4}
              placeholder="Décris l'ambition de ce club et ce que vous y faites..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full px-5 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
          </div>

          {/* Events Toggle */}
          <div className="flex items-center justify-between p-6 rounded-2xl bg-white/[0.02] border border-white/5">
            <div>
              <p className="text-sm font-bold text-white mb-1">Autoriser les événements</p>
              <p className="text-[10px] text-white/40">Permettre au club d&apos;organiser des rencontres et réservations.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={formData.allow_events}
                onChange={(e) => setFormData({...formData, allow_events: e.target.checked})}
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary shadow-lg border border-white/5"></div>
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
            <p className="text-xs text-amber-200/50 leading-relaxed italic">
              Note : Pour prévenir les abus, chaque club doit être validé par l'administration avant de devenir officiellement visible sur le campus.
            </p>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full py-5 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Créer mon club'}
          </button>
        </form>
      </div>
    </div>
  )
}

