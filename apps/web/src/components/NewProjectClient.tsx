'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Rocket, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { projectSchema } from '@/lib/validations'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { toast } from 'sonner'

export default function NewProjectClient() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [skillsInput, setSkillsInput] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [journey, setJourney] = useState('')
  const [resources, setResources] = useState<{name: string, url: string}[]>([])
  const [resName, setResName] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const addSkill = () => {
    const trimmed = skillsInput.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed])
      setSkillsInput('')
    }
  }

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    setFiles((prev) => [...prev, ...selected])

    selected.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        setPreviews((prev) => [...prev, ev.target?.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
    setPreviews(previews.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Vous devez être connecté.')

      // Validate with Zod
      const validation = projectSchema.safeParse({
        title,
        description,
        skills,
        journey,
        resources,
      })

      if (!validation.success) {
        throw new Error(validation.error.errors[0].message)
      }

      // Upload files to Cloudinary
      const mediaUrls: string[] = []
      for (const file of files) {
        try {
          const publicUrl = await uploadToCloudinary(file, 'projects')
          mediaUrls.push(publicUrl)
        } catch (uploadErr: any) {
          throw new Error('Erreur lors de l\'upload Cloudinary: ' + uploadErr.message)
        }
      }

      // Create project
      const { error: insertError } = await supabase.from('projects').insert({
        user_id: user.id,
        title,
        description,
        skills: skills || [],
        media_urls: mediaUrls,
        journey,
        resources,
      })

      if (insertError) throw insertError

      setIsSuccess(true)
      setTimeout(() => {
        router.push('/feed')
      }, 2000)
    } catch (err: any) {
      console.error('Project creation failed:', err)
      setError(err.message || 'Une erreur inattendue est survenue.')
      toast.error(err.message || 'Une erreur est survenue lors de la création du projet.')
      setLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6 animate-zoom-in">
          <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-emerald-500/10">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-fade-in-up" />
          </div>
          <h2 className="text-3xl font-black text-white">🎉 Projet publié !</h2>
          <p className="text-muted-foreground leading-relaxed font-medium">Félicitations ! Votre projet est maintenant visible par toute la communauté Campus Connect.</p>
          <div className="pt-4">
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500 animate-[progress_2s_ease-in-out]" />
            </div>
            <p className="text-[10px] text-muted-foreground/50 uppercase tracking-[0.2em] font-bold mt-4">Redirection vers le feed...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-blue-950/30 to-background pt-6 pb-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Publier un projet</h1>
          <p className="text-sm text-muted-foreground/70 mt-1">Montre tes compétences au monde entier</p>
        </div>

        <div className="bg-muted/30 border border-border rounded-2xl p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-blue-200/80 mb-1.5">
                Titre du projet *
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Application mobile de livraison"
                required
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-blue-200/80 mb-1.5">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Décris ton projet, le contexte, ce que tu as appris..."
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-1.5">
                Compétences
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                  placeholder="Ex: React, Python, Design..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                />
                <button type="button" onClick={addSkill} className="px-4 py-2.5 rounded-xl bg-primary/20 text-blue-300 text-sm font-medium hover:bg-primary/30 transition-all">
                  Ajouter
                </button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-primary/10 text-blue-300 text-xs font-medium"
                    >
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} className="text-blue-300/50 hover:text-blue-300 ml-1">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            {/* Project Journey (Parcours) */}
            <div className="pt-4 border-t border-white/5">
              <label htmlFor="journey" className="block text-sm font-medium text-blue-200/80 mb-1.5 uppercase tracking-wider">
                Mon Parcours / Journal du projet
              </label>
              <textarea
                id="journey"
                value={journey}
                onChange={(e) => setJourney(e.target.value)}
                rows={8}
                placeholder="Décris ici ton aventure : les étapes, les obstacles surmontés, tes victoires... (Format Markdown possible)"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none font-sans leading-relaxed"
              />
              <p className="text-[10px] text-muted-foreground/70 mt-2 italic font-medium">Explique comment tu es passé de l&apos;idée au résultat final.</p>
            </div>

            {/* Resources Section */}
            <div className="pt-4 border-t border-white/5">
              <label className="block text-sm font-medium text-blue-200/80 mb-3 uppercase tracking-wider">
                Ressources & Liens utiles
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <input
                  type="text"
                  value={resName}
                  onChange={(e) => setResName(e.target.value)}
                  placeholder="Nom (ex: Dépôt GitHub)"
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    placeholder="URL (https://...)"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (resName && resUrl) {
                        setResources([...resources, { name: resName, url: resUrl }]);
                        setResName(''); setResUrl('');
                      }
                    }} 
                    className="px-4 py-2.5 rounded-xl bg-blue-500/20 text-blue-300 text-sm font-bold hover:bg-blue-500/30 transition-all border border-indigo-500/20"
                  >
                    +
                  </button>
                </div>
              </div>
              
              {resources.length > 0 && (
                <div className="space-y-2">
                  {resources.map((res, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white">{res.name}</span>
                        <span className="text-[10px] text-primary truncate max-w-[200px]">{res.url}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setResources(resources.filter((_, idx) => idx !== i))}
                        className="text-muted-foreground/50 hover:text-red-400 p-1 transition-colors"
                      >
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* File upload */}
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-1.5">
                Médias (photos, vidéos)
              </label>
              <label className="flex flex-col items-center justify-center w-full h-32 rounded-xl bg-white/[0.02] border-2 border-dashed border-white/10 hover:border-primary/30 hover:bg-muted/40 transition-all cursor-pointer">
                <svg className="w-8 h-8 text-muted-foreground/50 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                </svg>
                <p className="text-xs text-muted-foreground/70">Cliquez pour ajouter des fichiers</p>
                <input type="file" className="hidden" multiple accept="image/*,video/*,.pdf" onChange={handleFileChange} />
              </label>

              {previews.length > 0 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                  {previews.map((preview, i) => (
                    <div key={i} className="relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden group">
                      <img src={preview} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-sm"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !title}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:from-primary/90 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/25"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Publication en cours...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Rocket className="w-5 h-5" /> Publier le projet
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

