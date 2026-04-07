'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Building, ShieldCheck, ShieldAlert, Mail, Globe, MapPin, Loader2, CheckCircle, XCircle, Briefcase } from 'lucide-react'

interface Company {
  id: string
  name: string
  sector: string | null
  email: string
  verified: boolean
  website: string | null
  address: string | null
  bio: string | null
  created_at: string
}

export default function AdminCompanies() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchCompanies()
  }, [])

  const fetchCompanies = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching companies:', error)
    else setCompanies(data || [])
    setLoading(false)
  }

  const toggleVerification = async (companyId: string, currentStatus: boolean) => {
    setUpdating(companyId)
    const { error } = await supabase
      .from('companies')
      .update({ verified: !currentStatus })
      .eq('id', companyId)
    
    if (error) {
      alert('Erreur lors du changement de statut de vérification.')
    } else {
      setCompanies(companies.map(c => c.id === companyId ? { ...c, verified: !currentStatus } : c))
    }
    setUpdating(null)
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Vérification Entreprises</h1>
          <p className="text-muted-foreground text-sm">Validez les comptes recruteurs pour activer les fonctionnalités de recherche de talents.</p>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-3xl bg-blue-500/5 border border-indigo-500/10">
           <Briefcase className="w-5 h-5 text-blue-400" />
           <div className="text-xs font-bold text-indigo-200 uppercase tracking-widest">
             {companies.filter(c => !c.verified).length} En attente de validation
           </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {companies.map((company) => (
            <div key={company.id} className="group bg-white/[0.02] border border-border rounded-[2rem] p-8 hover:bg-muted/40 transition-all flex flex-col lg:flex-row items-start gap-8 relative overflow-hidden">
              
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500/10 to-purple-600/10 border border-indigo-500/20 flex items-center justify-center text-3xl font-black text-blue-400 shadow-xl shadow-indigo-600/5 transition-transform group-hover:scale-105">
                {company.name.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-bold text-foreground tracking-tight">{company.name}</h3>
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                    company.verified 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  }`}>
                    {company.verified ? 'Vérifié' : 'En attente'}
                  </span>
                  <span className="text-[10px] text-muted-foreground/50 font-bold uppercase tracking-widest bg-white/5 px-2 py-1 rounded-lg">
                    {company.sector || "Secteur inconnu"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail className="w-4 h-4 text-white/10" />
                    {company.email}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-4 h-4 text-white/10" />
                    {company.address || "Non renseigné"}
                  </div>
                  {company.website && (
                    <div className="flex items-center gap-2 text-xs text-blue-400 group-hover:underline">
                      <Globe className="w-4 h-4 text-blue-400/30" />
                      <a href={company.website} target="_blank" rel="noopener noreferrer">{company.website.replace('https://', '').replace('http://', '')}</a>
                    </div>
                  )}
                </div>

                <p className="text-sm text-muted-foreground/70 leading-relaxed italic max-w-3xl border-l-2 border-white/5 pl-4 py-1">
                  "{company.bio || "Aucune description fournie par l'entreprise."}"
                </p>
              </div>

              <div className="w-full lg:w-auto flex lg:flex-col gap-3 min-w-[180px]">
                {updating === company.id ? (
                  <div className="flex items-center justify-center w-full py-4">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground/50" />
                  </div>
                ) : (
                  <>
                    <button 
                      onClick={() => toggleVerification(company.id, company.verified)}
                      className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg ${
                        company.verified 
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white shadow-red-500/5' 
                        : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-500/20'
                      }`}
                    >
                      {company.verified ? (
                        <><ShieldAlert className="w-4 h-4" /> Révoquer</>
                      ) : (
                        <><ShieldCheck className="w-4 h-4" /> Valider l'accès</>
                      )}
                    </button>
                    
                    {!company.verified && (
                       <button className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-white/5 text-muted-foreground text-xs font-black uppercase tracking-widest border border-white/10 hover:bg-white/10 hover:text-white transition-all">
                        <XCircle className="w-4 h-4" /> Supprimer
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
          {companies.length === 0 && (
            <div className="text-center py-40 bg-white/[0.01] border-2 border-dashed border-white/5 rounded-[3rem]">
              <Building className="w-12 h-12 text-white/5 mx-auto mb-4" />
              <div className="text-xs font-black text-white/10 uppercase tracking-widest">
                Aucune entreprise enregistrée
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

