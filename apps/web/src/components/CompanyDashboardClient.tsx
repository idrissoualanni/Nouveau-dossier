'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Building2, Plus, Users, LayoutDashboard, 
  Trash2, Eye, CheckCircle2, XCircle, 
  Loader2, Send, MapPin, Briefcase
} from 'lucide-react'
import Link from 'next/link'
import { notifyApplicationUpdate } from '@/app/actions/email-actions'

interface JobOffer {
  id: string
  title: string
  description: string
  type: string
  location: string | null
  active: boolean
  created_at: string
  _count?: { applications: number }
}

interface Application {
  id: string
  offer_id: string
  status: string
  created_at: string
  users: {
    id: string
    full_name: string
    avatar_url: string | null
    university: string | null
    major: string | null
    email: string
  }
}

export default function CompanyDashboardClient() {
  const [offers, setOffers] = useState<JobOffer[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [showOfferForm, setShowOfferForm] = useState(false)
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  // Form state
  const [newOffer, setNewOffer] = useState({
    title: '',
    description: '',
    type: 'Stage',
    location: '',
    salary_range: '',
    skills_required: ''
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Fetch offers
    const { data: offersData } = await supabase
      .from('job_offers')
      .select('*')
      .eq('company_id', user.id)
      .order('created_at', { ascending: false })

    // Fetch applications for all company's offers
    const { data: appsData } = await supabase
      .from('job_applications')
      .select(`
        *,
        users!job_applications_student_id_fkey(id, full_name, avatar_url, university, major, email)
      `)
      .in('offer_id', (offersData || []).map(o => o.id))
      .order('created_at', { ascending: false })

    setOffers(offersData || [])
    setApplications(appsData as any || [])
    setLoading(false)
  }

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    const { error } = await supabase
      .from('job_offers')
      .insert({
        ...newOffer,
        company_id: user?.id,
        skills_required: newOffer.skills_required.split(',').map(s => s.trim()).filter(s => s)
      })

    if (!error) {
      setShowOfferForm(false)
      setNewOffer({ title: '', description: '', type: 'Stage', location: '', salary_range: '', skills_required: '' })
      fetchData()
    }
    setSaving(false)
  }

  const handleUpdateAppStatus = async (appId: string, status: string) => {
    const { error } = await supabase
      .from('job_applications')
      .update({ status })
      .eq('id', appId)
    
    if (!error) {
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a))
      
      // Notify student
      const app = applications.find(a => a.id === appId)
      const offer = offers.find(o => o.id === app?.offer_id)
      
      if (app && offer) {
        // Notification Interne
        await supabase.from('notifications').insert({
          user_id: app.users.id,
          title: status === 'accepted' ? 'Félicitations !' : 'Mise à jour candidature',
          content: status === 'accepted' 
            ? `Votre candidature pour "${offer.title}" a été acceptée ! L'entreprise va vous contacter.`
            : `Votre candidature pour "${offer.title}" a été refusée.`,
          type: status === 'accepted' ? 'success' : 'info'
        })

        // Notification Email par Resend
        if (app.users.email) {
          notifyApplicationUpdate(
            app.users.email, 
            "CampusConnect Recruitment", // Idéalement le nom de l'entreprise
            status,
            offer.title
          )
        }
      }
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-background pt-32 flex justify-center">
      <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-background pt-6 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <LayoutDashboard className="w-8 h-8 text-primary/90" />
              Espace Recruteur
            </h1>
            <p className="text-muted-foreground mt-1">Gérez vos opportunités et trouvez vos futurs talents.</p>
          </div>
          <button 
            onClick={() => setShowOfferForm(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-primary/20"
          >
            <Plus className="w-5 h-5" /> Publier une offre
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Active Offers List */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4 px-2">Mes Annonces ({offers.length})</h2>
            {offers.map(offer => (
              <button
                key={offer.id}
                onClick={() => setActiveOfferId(offer.id === activeOfferId ? null : offer.id)}
                className={`w-full text-left p-5 rounded-3xl border transition-all ${
                  activeOfferId === offer.id 
                  ? 'bg-primary/10 border-primary/50 shadow-lg shadow-primary/5' 
                  : 'bg-muted/30 border-border hover:border-white/10'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-white truncate pr-4">{offer.title}</h3>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${offer.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-muted/50 text-muted-foreground'}`}>
                    {offer.active ? 'Active' : 'Close'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground text-xs">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {applications.filter(a => a.offer_id === offer.id).length} Candidats</span>
                  <span>•</span>
                  <span>{offer.type}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Applications Details */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4 px-2">
              {activeOfferId ? `Candidatures pour "${offers.find(o => o.id === activeOfferId)?.title}"` : 'Toutes les candidatures'}
            </h2>
            
            <div className="space-y-4">
              {(activeOfferId ? applications.filter(a => a.offer_id === activeOfferId) : applications).map(app => (
                <div key={app.id} className="bg-muted/30/60 backdrop-blur-md border border-border rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 overflow-hidden flex items-center justify-center">
                      {app.users.avatar_url ? (
                        <img src={app.users.avatar_url} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl font-black text-muted-foreground">{app.users.full_name.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-foreground">{app.users.full_name}</h4>
                      <p className="text-sm text-muted-foreground">{app.users.major} @ {app.users.university}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link 
                      href={`/profile?id=${app.users.id}`}
                      className="p-2.5 rounded-xl bg-muted/50 text-muted-foreground hover:text-white hover:bg-slate-700 transition-all"
                      title="Voir le profil"
                    >
                      <Eye className="w-5 h-5" />
                    </Link>

                    {app.status === 'pending' ? (
                      <>
                        <button 
                          onClick={() => handleUpdateAppStatus(app.id, 'accepted')}
                          className="flex items-center gap-2 bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-600 hover:text-white transition-all"
                        >
                          Accepter
                        </button>
                        <button 
                          onClick={() => handleUpdateAppStatus(app.id, 'rejected')}
                          className="flex items-center gap-2 bg-red-600/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-600 hover:text-white transition-all"
                        >
                          Refuser
                        </button>
                      </>
                    ) : (
                      <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${
                        app.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {app.status === 'accepted' ? 'Acceptée' : 'Refusée'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              
              {applications.length === 0 && (
                <div className="text-center py-12 text-muted-foreground/60 font-medium">
                  Aucune candidature pour le moment.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Create Offer Modal */}
        {showOfferForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowOfferForm(false)} />
            <div className="relative w-full max-w-2xl bg-muted/30 border border-border rounded-3xl p-8 shadow-2xl animate-fade-in-up">
              <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                <Send className="w-6 h-6 text-primary/90" />
                Publier une opportunité
              </h2>
              
              <form onSubmit={handleCreateOffer} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Titre du poste</label>
                    <input 
                      required
                      value={newOffer.title}
                      onChange={e => setNewOffer({...newOffer, title: e.target.value})}
                      className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary/50"
                      placeholder="e.g. Stage Développeur React"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Type de contrat</label>
                    <select 
                      value={newOffer.type}
                      onChange={e => setNewOffer({...newOffer, type: e.target.value})}
                      className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary/50"
                    >
                      <option>Stage</option>
                      <option>Alternance</option>
                      <option>CDI</option>
                      <option>CDD</option>
                      <option>Freelance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Lieu</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input 
                      value={newOffer.location}
                      onChange={e => setNewOffer({...newOffer, location: e.target.value})}
                      className="w-full bg-muted/50 border-none rounded-2xl p-4 pl-12 text-white focus:ring-2 focus:ring-primary/50"
                      placeholder="Paris, Remote..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Description du poste</label>
                  <textarea 
                    required
                    value={newOffer.description}
                    onChange={e => setNewOffer({...newOffer, description: e.target.value})}
                    rows={4}
                    className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary/50"
                    placeholder="Missions, environnement technique..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Compétences (séparées par des virgules)</label>
                  <input 
                    value={newOffer.skills_required}
                    onChange={e => setNewOffer({...newOffer, skills_required: e.target.value})}
                    className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-primary/50"
                    placeholder="React, TypeScript, Figma..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowOfferForm(false)}
                    className="flex-1 bg-muted/50 text-white p-4 rounded-2xl font-bold hover:bg-slate-700 transition-all"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-primary text-white p-4 rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Publier maintenant'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

