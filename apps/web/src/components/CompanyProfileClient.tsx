'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Building, ShieldCheck, Mail, Globe, MapPin, Loader2, CheckCircle2, AlertCircle, Save, Search } from 'lucide-react'
import Link from 'next/link'

interface Company {
  id: string
  name: string
  sector: string | null
  email: string
  verified: boolean
  website?: string | null
  address?: string | null
  bio?: string | null
}

export default function CompanyProfileClient() {
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isNew, setIsNew] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    sector: '',
    website: '',
    address: '',
    bio: ''
  })

  const supabase = createClient()

  useEffect(() => {
    fetchCompany()
  }, [])

  const fetchCompany = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.user_metadata.role !== 'company') {
      window.location.href = '/feed' // Redirect non-companies
      return
    }

    // Try to find in companies table
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('email', user.email)
      .single()
    
    if (error && error.code === 'PGRST116') {
      // Not found, create initial state
      setIsNew(true)
      setFormData({
        ...formData,
        name: user.user_metadata.full_name || '',
      })
    } else if (data) {
      setCompany(data as Company)
      setFormData({
        name: data.name,
        sector: data.sector || '',
        website: data.website || '',
        address: data.address || '',
        bio: data.bio || ''
      })
    }
    setLoading(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const companyData = {
      name: formData.name,
      sector: formData.sector,
      email: user.email,
      website: formData.website,
      address: formData.address,
      bio: formData.bio
    }

    let error
    if (isNew) {
      const { error: insertError } = await supabase
        .from('companies')
        .insert(companyData)
      error = insertError
    } else {
      const { error: updateError } = await supabase
        .from('companies')
        .update(companyData)
        .eq('id', company?.id)
      error = updateError
    }

    if (error) {
      console.error('Error saving company profile:', error)
      alert('Erreur lors de la sauvegarde du profil.')
    } else {
      setSuccess(true)
      setIsNew(false)
      fetchCompany()
      setTimeout(() => setSuccess(false), 3000)
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-muted-foreground/50 font-medium tracking-widest uppercase text-[10px]">Chargement de votre espace...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      
      {/* Header Statut */}
      <div className="bg-muted/30 border border-border rounded-[2.5rem] p-8 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[80px] -z-10" />
        
        <div className="flex items-center gap-6 text-center md:text-left">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-indigo-600/20">
            {formData.name.charAt(0).toUpperCase() || <Building className="w-10 h-10" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">{formData.name || "Ma Compagnie"}</h1>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                company?.verified 
                ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              }`}>
                {company?.verified ? <ShieldCheck className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                {company?.verified ? "Vérifié" : "En attente de vérification"}
              </span>
            </div>
          </div>
        </div>

        {!company?.verified && (
          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl max-w-sm">
            <p className="text-[11px] text-amber-200/60 leading-relaxed font-bold uppercase tracking-wider">
              Note : Vous ne pourrez pas contacter les étudiants tant que votre entreprise n'a pas été validée par nos administrateurs.
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="bg-muted/30 border border-border rounded-[2rem] p-8 space-y-6">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">Informations de l&apos;entreprise</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest ml-1">Nom Public</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-5 py-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest ml-1">Secteur d&apos;activité</label>
                <input
                  placeholder="Ex: Technologie, Banque, Design..."
                  type="text"
                  value={formData.sector}
                  onChange={e => setFormData({...formData, sector: e.target.value})}
                  className="w-full px-5 py-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest ml-1">À propos de nous</label>
              <textarea
                rows={4}
                placeholder="Décrivez votre entreprise et ce que vous cherchez chez les étudiants..."
                value={formData.bio}
                onChange={e => setFormData({...formData, bio: e.target.value})}
                className="w-full px-5 py-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest ml-1">Site Web (URL)</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                  <input
                    type="url"
                    value={formData.website}
                    onChange={e => setFormData({...formData, website: e.target.value})}
                    placeholder="https://votre-site.com"
                    className="w-full pl-12 pr-5 py-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest ml-1">Localisation</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                  <input
                    type="text"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Abidjan, Dakar, Douala..."
                    className="w-full pl-12 pr-5 py-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <button
              disabled={saving}
              type="submit"
              className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-3 mt-4"
            >
              {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-5 h-5" />}
              {success ? "Profil Enregistré !" : "Sauvegarder les modifications"}
            </button>
          </form>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-6">
          <Link 
            href="/recruitment"
            className="block group p-6 rounded-[2rem] bg-blue-600/10 border border-indigo-500/20 hover:bg-blue-600/20 transition-all duration-500 text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-600/40">
              <Search className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Rechercher des Talents</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Explorez les portfolios et projets des étudiants du campus.
            </p>
          </Link>

          <div className="p-6 rounded-[2rem] bg-muted/30 border border-border space-y-4">
            <h4 className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest text-center">Contact & Support</h4>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
              <Mail className="w-4 h-4 text-blue-400" />
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground font-bold uppercase">Support Recruteur</p>
                <p className="text-xs text-white truncate font-medium">support@campusconnect.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

