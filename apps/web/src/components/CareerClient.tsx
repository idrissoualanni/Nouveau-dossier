'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Briefcase, MapPin, Clock, Search, Filter, 
  ChevronRight, ArrowRight, Building2, CheckCircle2,
  Loader2, BadgeInfo
} from 'lucide-react'
import Link from 'next/link'
import { sendEmail } from '@/app/actions/email-actions'

interface JobOffer {
  id: string
  title: string
  description: string
  type: 'CDI' | 'CDD' | 'Stage' | 'Alternance' | 'Freelance'
  location: string | null
  salary_range: string | null
  skills_required: string[]
  company_id: string
  created_at: string
  users?: {
    full_name: string
    avatar_url: string | null
    email?: string
  }
}

export default function CareerClient() {
  const [offers, setOffers] = useState<JobOffer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [applying, setApplying] = useState<string | null>(null)
  const [appliedOffers, setAppliedOffers] = useState<string[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [typeFilter])

  const fetchData = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setCurrentUserId(user.id)
      const { data: apps } = await supabase
        .from('job_applications')
        .select('offer_id')
        .eq('student_id', user.id)
      
      if (apps) setAppliedOffers(apps.map(a => a.offer_id))
    }

    let query = supabase
      .from('job_offers')
      .select('*, users!job_offers_company_id_fkey(full_name, avatar_url, email)')
      .eq('active', true)
      .order('created_at', { ascending: false })

    if (typeFilter !== 'all') {
      query = query.eq('type', typeFilter)
    }

    const { data, error } = await query
    if (error) console.error('Error fetching jobs:', error)
    else setOffers(data as any)
    
    setLoading(false)
  }

  const handleApply = async (offerId: string) => {
    if (!currentUserId) return
    setApplying(offerId)
    
    const { error } = await supabase
      .from('job_applications')
      .insert({
        offer_id: offerId,
        student_id: currentUserId,
        status: 'pending'
      })

    if (!error) {
      setAppliedOffers(prev => [...prev, offerId])
      
      // Notify company
      const offer = offers.find(o => o.id === offerId)
      if (offer) {
        // Notification Interne
        await supabase.from('notifications').insert({
          user_id: offer.company_id,
          title: 'Nouvelle candidature !',
          content: `Un étudiant a postulé à votre offre : ${offer.title}`,
          type: 'info',
          link: '/companies/dashboard'
        })

        // Notification Email par Resend
        if (offer.users?.email) {
          sendEmail({
            to: offer.users!.email!,
            subject: `Nouvelle candidature pour ${offer.title}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                  <h2 style="color: #6366f1;">Nouvelle Candidature !</h2>
                  <p>Un étudiant vient de postuler à votre offre d'emploi <strong>${offer.title}</strong> sur CampusConnect.</p>
                  <p>Consultez votre dashboard pour voir son profil et prendre une décision.</p>
                  <a href="https://campusconnect-beta.vercel.app/companies/dashboard" style="display:inline-block; background:#6366f1; color:white; padding:12px 25px; border-radius:8px; text-decoration:none; font-weight:bold;">
                    Voir mon Dashboard
                  </a>
                </div>
              `
          })
        }
      }
    }
    setApplying(null)
  }

  const filteredOffers = offers.filter(o => 
    o.title.toLowerCase().includes(search.toLowerCase()) ||
    o.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background pt-6 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
            Propulsez votre <span className="text-primary/90">Carrière</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Trouvez les meilleures opportunités de stages et d'emplois au sein du réseau CampusConnect.
          </p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col lg:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Rechercher un poste, une compétence..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-muted/30 border border-border rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
            />
          </div>
          
          <div className="flex gap-2 p-1 bg-muted/30 border border-border rounded-2xl">
            {['all', 'Stage', 'Alternance', 'CDI', 'Freelance'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                  typeFilter === t 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'text-muted-foreground hover:text-white hover:bg-white/5'
                }`}
              >
                {t === 'all' ? 'Tous' : t}
              </button>
            ))}
          </div>
        </div>

        {/* Offers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-64 bg-muted/30 animate-pulse rounded-3xl border border-border" />
            ))}
          </div>
        ) : filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredOffers.map((offer) => (
              <div 
                key={offer.id}
                className="group bg-muted/30 border border-border hover:border-primary/30 rounded-3xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-blue-700 flex items-center justify-center text-xl font-black text-white shadow-xl shadow-primary/20">
                      {offer.users?.full_name?.charAt(0) || <Building2 />}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{offer.title}</h3>
                      <p className="text-muted-foreground text-sm font-medium flex items-center gap-1.5 uppercase tracking-wider">
                        {offer.users?.full_name}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                    {offer.type}
                  </span>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground/60" />
                    {offer.location || 'Distanciel / Bureaux'}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground/60" />
                    Publié il y a {new Date(offer.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {offer.skills_required?.map(skill => (
                    <span key={skill} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-border">
                  {offer.salary_range && (
                    <div className="text-emerald-400/80 font-bold text-sm">
                      {offer.salary_range}
                    </div>
                  )}
                  
                  {appliedOffers.includes(offer.id) ? (
                    <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold uppercase tracking-widest bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
                      <CheckCircle2 className="w-4 h-4" /> Déjà postulé
                    </div>
                  ) : (
                    <button
                      onClick={() => handleApply(offer.id)}
                      disabled={applying === offer.id}
                      className="group/btn flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                    >
                      {applying === offer.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>Postuler <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-muted/30/20 rounded-3xl border border-dashed border-border">
            <BadgeInfo className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-muted-foreground">Aucune offre trouvée</h3>
            <p className="text-muted-foreground/60 mt-2">Revenez plus tard pour de nouvelles opportunités.</p>
          </div>
        )}

      </div>
    </div>
  )
}

