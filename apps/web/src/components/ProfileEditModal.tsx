'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Camera, Github, Linkedin, Globe, Loader2, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface ProfileEditModalProps {
  isOpen: boolean
  onClose: () => void
  profile: any
  onSave: (data: any) => Promise<void>
  isSaving: boolean
  bannerUrl: string | null
  onBannerUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
}

export default function ProfileEditModal({
  isOpen,
  onClose,
  profile,
  onSave,
  isSaving,
  bannerUrl,
  onBannerUpload
}: ProfileEditModalProps) {
  // Sync internal state with profile prop when it opens
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [major, setMajor] = useState(profile?.major || '')
  const [location, setLocation] = useState(profile?.location || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [skills, setSkills] = useState<string[]>(profile?.skills || [])
  const [skillInput, setSkillInput] = useState('')
  const [githubUrl, setGithubUrl] = useState(profile?.github_url || '')
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedin_url || '')
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolio_url || '')
  const [isOpenToWork, setIsOpenToWork] = useState(profile?.is_open_to_work || false)
  const [isEntrepreneur, setIsEntrepreneur] = useState(profile?.is_entrepreneur || false)
  
  const bannerInputRef = useRef<HTMLInputElement>(null)

  // Sync state when profile changes or modal opens
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setMajor(profile.major || '')
      setLocation(profile.location || '')
      setBio(profile.bio || '')
      setSkills(profile.skills || [])
      setGithubUrl(profile.github_url || '')
      setLinkedinUrl(profile.linkedin_url || '')
      setPortfolioUrl(profile.portfolio_url || '')
      setIsOpenToWork(profile.is_open_to_work || false)
      setIsEntrepreneur(profile.is_entrepreneur || false)
    }
  }, [profile, isOpen])

  const addSkill = () => {
    if (skillInput && !skills.includes(skillInput) && skills.length < 15) {
      setSkills([...skills, skillInput])
      setSkillInput('')
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove))
  }

  const handleSave = async () => {
    await onSave({
      full_name: fullName,
      major,
      location,
      bio,
      skills,
      github_url: githubUrl,
      linkedin_url: linkedinUrl,
      portfolio_url: portfolioUrl,
      is_open_to_work: isOpenToWork,
      is_entrepreneur: isEntrepreneur
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            className="bg-muted/30 border border-white/10 rounded-2xl w-full max-w-xl max-h-[85vh] overflow-hidden shadow-2xl relative z-10"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <h2 className="text-sm font-black text-white uppercase tracking-widest italic">Modifier Profil</h2>
              <button 
                onClick={onClose} 
                className="p-1.5 rounded-lg text-muted-foreground/70 hover:text-white hover:bg-white/5 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto max-h-[calc(85vh-120px)] space-y-6 custom-scrollbar">
              {/* Image de Couverture - Plus compacte */}
              <section>
                <p className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-[0.3em] mb-3">Esthétique</p>
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 group/banner-upload">
                  <div className="w-24 h-16 rounded-lg overflow-hidden bg-white/5 border border-white/10 shrink-0 relative">
                    {bannerUrl ? (
                      <img src={bannerUrl} alt="banner" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/10 to-indigo-500/10" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] text-muted-foreground mb-2">Bannière profil (1200x400)</p>
                    <input type="file" ref={bannerInputRef} onChange={onBannerUpload} className="hidden" accept="image/*" />
                    <button
                      onClick={() => bannerInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-muted-foreground text-[9px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all border border-white/5"
                      disabled={isSaving}
                    >
                      <Camera className="w-3 h-3" /> 
                      Modifier
                    </button>
                  </div>
                </div>
              </section>

              {/* Infos de base - Plus denses */}
              <section className="space-y-4">
                <p className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-[0.3em]">Identité</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-muted-foreground/70 uppercase tracking-widest ml-1">Nom Complet</label>
                    <input 
                      value={fullName} 
                      onChange={e => setFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:ring-1 focus:ring-primary transition-all"
                      placeholder="Nom..." 
                    />
                  </div>
                  {profile?.role === 'student' && (
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-muted-foreground/70 uppercase tracking-widest ml-1">Filière</label>
                      <input 
                        value={major} 
                        onChange={e => setMajor(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:ring-1 focus:ring-primary transition-all"
                        placeholder="Ex: Informatique..." 
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-muted-foreground/70 uppercase tracking-widest ml-1">Localisation</label>
                  <input 
                    value={location} 
                    onChange={e => setLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:ring-1 focus:ring-primary transition-all"
                    placeholder="Ville, Pays" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-muted-foreground/70 uppercase tracking-widest ml-1">Biographie</label>
                  <textarea 
                    value={bio} 
                    onChange={e => setBio(e.target.value)} 
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:ring-1 focus:ring-primary resize-none transition-all"
                    placeholder="Bio rapide..." 
                  />
                </div>
              </section>

              {/* Réseaux - Ultra Minimaliste */}
              <section className="space-y-4">
                <p className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-[0.3em]">Social</p>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { icon: Github, val: githubUrl, set: setGithubUrl, ph: "github.com/nom" },
                    { icon: Linkedin, val: linkedinUrl, set: setLinkedinUrl, ph: "linkedin.com/in/nom" },
                    { icon: Globe, val: portfolioUrl, set: setPortfolioUrl, ph: "portfolio.com" }
                  ].map((item, i) => (
                    <div key={i} className="relative group">
                      <item.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
                      <input 
                        value={item.val} 
                        onChange={e => item.set(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-[11px] focus:ring-1 focus:ring-primary transition-all"
                        placeholder={item.ph} 
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Status Section - Horizontal Toggles */}
              <section className="flex gap-2">
                {[
                  { label: "Open to Work", state: isOpenToWork, set: setIsOpenToWork, color: "emerald" },
                  { label: "Entrepreneur", state: isEntrepreneur, set: setIsEntrepreneur, color: "amber" }
                ].map((toggle, i) => (
                  <button
                    key={i}
                    onClick={() => toggle.set(!toggle.state)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border transition-all",
                      toggle.state 
                        ? `bg-${toggle.color}-500/10 border-${toggle.color}-500/30 text-${toggle.color}-400` 
                        : "bg-white/[0.02] border-white/5 text-muted-foreground/50 hover:text-muted-foreground"
                    )}
                  >
                    <span className="text-[9px] font-black uppercase tracking-widest">{toggle.label}</span>
                    {toggle.state && <Check className="w-3 h-3" />}
                  </button>
                ))}
              </section>
            </div>

            <div className="p-5 bg-muted/30 border-t border-white/5 flex gap-3">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-[2] py-3 rounded-xl bg-primary text-white font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Confirmer'}
              </button>
              <button 
                onClick={onClose} 
                className="flex-1 py-3 rounded-xl bg-white/5 text-muted-foreground/70 text-[10px] font-black uppercase tracking-widest hover:text-white transition-all"
              >
                Annuler
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
