'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, Calendar, MapPin, Share2, Shield, MessageSquare, ChevronLeft, Loader2, UserPlus, UserMinus, Check, Settings } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { usePostHog } from 'posthog-js/react'
import MapComponent from './MapComponent'

interface Club {
  id: string
  name: string
  description: string | null
  university: string | null
  avatar_url: string | null
  status: string
  created_by: string
  skills: string[] | null
  media_urls: string[] | null
  allow_events: boolean
}

export default function ClubDetailClient({ clubId }: { clubId: string }) {
  const [club, setClub] = useState<Club | null>(null)
  const [loading, setLoading] = useState(true)
  const [isMember, setIsMember] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [memberStatus, setMemberStatus] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)
  const [activeTab, setActiveTab] = useState<'about' | 'announcements' | 'events'>('about')
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [showAnnounceModal, setShowAnnounceModal] = useState(false)
  const [announceTitle, setAnnounceTitle] = useState('')
  const [announceContent, setAnnounceContent] = useState('')
  const [postingAnnounce, setPostingAnnounce] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current
  const posthog = usePostHog()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setCurrentUser(user))
    fetchClub()
    checkMembership()
    fetchAnnouncements()
  }, [clubId])

  const fetchClub = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('clubs')
      .select('*')
      .eq('id', clubId)
      .single()
    
    if (data) setClub(data as Club)
    setLoading(false)
  }

  const checkMembership = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (club && club.created_by === user.id) {
      setIsOwner(true)
    }

    const { data } = await supabase
      .from('club_members')
      .select('status')
      .eq('club_id', clubId)
      .eq('user_id', user.id)
      .maybeSingle()
    
    if (data) {
      setIsMember(true)
      setMemberStatus(data.status)
    }
  }

  const fetchAnnouncements = async () => {
    const { data } = await supabase
      .from('club_announcements')
      .select('*')
      .eq('club_id', clubId)
      .order('created_at', { ascending: false })
    
    if (data) setAnnouncements(data)
  }

  const handlePostAnnounce = async () => {
    if (!announceContent) return
    setPostingAnnounce(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    const { error } = await supabase
      .from('club_announcements')
      .insert({
        club_id: clubId,
        author_id: user?.id,
        title: announceTitle,
        content: announceContent
      })
    
    if (!error) {
      toast.success("Annonce publiée !")
      setAnnounceTitle('')
      setAnnounceContent('')
      setShowAnnounceModal(false)
      fetchAnnouncements()
      
      // Notify all members (via a simple broadcast if possible, or just standard notifications)
      // In a real app, this would be a database trigger or an edge function task
    } else {
      toast.error("Erreur lors de la publication")
    }
    setPostingAnnounce(false)
  }

  const handleJoinLeave = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Veuillez vous connecter pour rejoindre un club")
      return
    }

    setJoining(true)
    if (isMember) {
      const { error } = await supabase
        .from('club_members')
        .delete()
        .eq('club_id', clubId)
        .eq('user_id', user.id)
      
      if (!error) {
        setIsMember(false)
        
        // Track event
        posthog.capture('club_left', {
          club_id: clubId,
          club_name: club?.name
        })
        
        toast.info("Vous avez quitté le club")
      }
    } else {
      const { error } = await supabase
        .from('club_members')
        .insert({ 
          club_id: clubId, 
          user_id: user.id,
          status: 'pending' 
        })
      
      if (!error) {
        setIsMember(true)
        setMemberStatus('pending')
        
        // Track event
        posthog.capture('club_joined', {
          club_id: clubId,
          club_name: club?.name,
          status: 'pending'
        })
        
        toast.success("Demande d'adhésion envoyée !")
        
        // Notify club admin (optional but good)
        await supabase.from('notifications').insert({
          user_id: club?.created_by,
          title: "Nouveau membre !",
          content: "Un étudiant vient de rejoindre votre club.",
          type: 'success',
          link: `/clubs/${clubId}`
        })
      }
    }
    setJoining(false)
  }

  const handleShare = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({ title: club?.name || 'Club', url }).catch(console.error)
    } else {
      navigator.clipboard.writeText(url)
      toast.success("Lien du club copié !")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-6 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 animate-pulse">
          {/* Back link skeleton */}
          <div className="h-5 w-32 bg-muted rounded-lg mb-8" />
          {/* Hero skeleton */}
          <div className="rounded-[2.5rem] overflow-hidden bg-muted/30 border border-border/60 mb-12 p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center md:items-end">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-muted shrink-0" />
            <div className="flex-1 space-y-4 w-full">
              <div className="h-4 bg-muted rounded-lg w-1/4" />
              <div className="h-10 bg-muted rounded-xl w-3/4" />
              <div className="h-4 bg-muted/50 rounded-lg w-1/2" />
            </div>
          </div>
          {/* Tabs skeleton */}
          <div className="flex gap-4 border-b border-border/60 mb-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 w-24 bg-muted/50 rounded-lg" />
            ))}
          </div>
          {/* Content skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-3">
              <div className="h-4 bg-muted/50 rounded-lg w-full" />
              <div className="h-4 bg-muted/50 rounded-lg w-5/6" />
              <div className="h-4 bg-muted/50 rounded-lg w-4/6" />
            </div>
            <div className="space-y-4">
              <div className="h-40 bg-muted/30 border border-border rounded-3xl" />
              <div className="h-32 bg-muted/30 border border-border rounded-3xl" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!club) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Club introuvable</h1>
        <Link href="/clubs" className="text-blue-400 hover:underline">Retour à la liste</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pt-6 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Back link */}
        <Link href="/clubs" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group">
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Tous les clubs</span>
        </Link>

        {/* Hero Section */}
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background border border-border mb-12">
          <div className="absolute inset-0 dark:bg-grid-white/[0.02] bg-[size:32px_32px]" />
          
          <div className="relative p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center md:items-end">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center text-4xl font-bold text-foreground shadow-2xl shadow-primary/20">
              {club.name.charAt(0)}
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-blue-400 text-xs font-bold uppercase tracking-wider">
                  {club.university || "Université Générale"}
                </span>
                {club.status === 'active' && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-3 h-3" /> Officiel
                  </span>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground mb-2 leading-tight">
                {club.name}
              </h1>
              <p className="text-muted-foreground max-w-2xl leading-relaxed italic">
                &quot;{club.description || "Inspirer, Créer, Partager."}&quot;
              </p>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleJoinLeave}
                disabled={joining}
                title={isMember ? (memberStatus === 'pending' ? "Demande en attente" : "Quitter le club") : "Rejoindre le club"}
                className={`w-14 h-14 rounded-2xl font-bold transition-all shadow-xl flex items-center justify-center ${
                  isMember 
                    ? (memberStatus === 'pending' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-muted/50 text-rose-400 border border-border hover:bg-rose-500/10' )
                    : 'bg-primary text-foreground hover:bg-primary/90 shadow-primary/20'
                }`}
              >
                {joining ? <Loader2 className="w-5 h-5 animate-spin" /> : isMember ? (memberStatus === 'pending' ? <Check className="w-6 h-6 animate-pulse" /> : <UserMinus className="w-6 h-6" />) : <UserPlus className="w-6 h-6" />}
              </button>

              {isOwner && (
                <Link 
                  href={`/clubs/${clubId}/manage`}
                  className="w-14 h-14 rounded-2xl bg-muted/50 text-muted-foreground hover:text-foreground border border-border hover:border-white/20 transition-all shadow-xl flex items-center justify-center group"
                  title="Gérer le club"
                >
                  <Settings className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
                </Link>
              )}
              
              <button 
                onClick={handleShare}
                title="Partager le club"
                className="w-14 h-14 rounded-2xl bg-muted/30 border border-border text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-all"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Tabs / Info */}
        <div className="flex gap-4 border-b border-border/60 mb-8">
          <button 
            onClick={() => setActiveTab('about')}
            className={`px-6 py-4 text-sm font-bold transition-all relative ${activeTab === 'about' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            À propos
            {activeTab === 'about' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary" />}
          </button>
          <button 
            onClick={() => setActiveTab('announcements')}
            className={`px-6 py-4 text-sm font-bold transition-all relative ${activeTab === 'announcements' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Annonces ({announcements.length})
            {activeTab === 'announcements' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary" />}
          </button>
          {club.allow_events !== false && (
            <button 
              onClick={() => setActiveTab('events')}
              className={`px-6 py-4 text-sm font-bold transition-all relative ${activeTab === 'events' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Événements
              {activeTab === 'events' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary" />}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            
            {activeTab === 'about' ? (
              <section>
                <div className="prose prose-invert max-w-none">
                  <p className="text-muted-foreground leading-relaxed text-lg">
                    {club.description || "Ce club n'a pas encore ajouté de description détaillée."}
                  </p>
                </div>
              </section>
            ) : activeTab === 'announcements' ? (
              <section className="space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-foreground">Annonces du club</h2>
                  {currentUser && club.created_by === currentUser.id && (
                     <button 
                      onClick={() => setShowAnnounceModal(true)}
                      className="px-4 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-all border border-primary/20"
                    >
                      Nouvelle annonce
                    </button>
                  )}
                </div>

                {announcements.length === 0 ? (
                  <div className="p-12 rounded-[2rem] border-2 border-dashed border-border/40 flex flex-col items-center justify-center text-center">
                    <MessageSquare className="w-12 h-12 text-foreground/5 mb-4" />
                    <p className="text-muted-foreground/50">Aucune annonce pour le moment.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {announcements.map((announce) => (
                      <div key={announce.id} className="p-6 rounded-3xl bg-muted/30 border border-border/60 hover:border-border transition-all group">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{announce.title}</h3>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
                            {new Date(announce.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{announce.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <section>
                <div className="p-12 rounded-[2rem] border-2 border-dashed border-border/40 flex flex-col items-center justify-center text-center">
                  <Calendar className="w-12 h-12 text-foreground/5 mb-4" />
                  <p className="text-muted-foreground/50">La gestion des événements est en cours de déploiement.</p>
                </div>
              </section>
            )}
          </div>

          <div className="space-y-8">
             <div className="bg-muted/30 border border-border rounded-3xl p-6">
                <h3 className="text-sm font-bold text-foreground mb-6 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" /> Membres du Bureau
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-blue-400 font-bold">A</div>
                    <div>
                      <div className="text-sm font-bold text-foreground">Admin Club</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Président</div>
                    </div>
                  </div>
                </div>
                <button className="w-full mt-8 py-3 rounded-xl bg-muted/50 text-muted-foreground text-xs font-bold hover:bg-muted transition-all">
                   Voir tous les membres
                </button>
             </div>

             <div className="bg-gradient-to-br from-primary/20 to-indigo-600/5 border border-primary/20 rounded-3xl p-6">
                <h3 className="text-sm font-bold text-blue-300 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Espace de discussion
                </h3>
                <p className="text-xs text-blue-200/40 leading-relaxed mb-6">
                  Le chat interne du club permet de coordonner les activités et de discuter entre membres.
                </p>
                {isMember ? (
                  <Link 
                    href="/messages"
                    className="w-full py-3 rounded-xl bg-primary text-foreground text-xs font-bold flex items-center justify-center hover:bg-primary/90 transition-all"
                  >
                     Ouvrir le chat
                  </Link>
                ) : (
                  <button 
                    disabled
                    className="w-full py-3 rounded-xl bg-primary text-foreground text-xs font-bold opacity-50 cursor-not-allowed"
                  >
                     Ouvrir le chat
                  </button>
                )}
             </div>
          </div>
        </div>

      </div>

      {/* Announcements Modal */}
      {showAnnounceModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-8 shadow-xl">
            <h2 className="text-2xl font-bold text-foreground mb-6">Nouvelle Annonce</h2>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">Titre (Optionnel)</label>
                <input 
                  type="text"
                  value={announceTitle}
                  onChange={(e) => setAnnounceTitle(e.target.value)}
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary/50 outline-none transition-all"
                  placeholder="Ex: Réunion exceptionnelle"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">Contenu</label>
                <textarea 
                  value={announceContent}
                  onChange={(e) => setAnnounceContent(e.target.value)}
                  rows={5}
                  className="w-full bg-muted/50 border border-border rounded-2xl px-4 py-3 text-foreground focus:border-primary/50 outline-none transition-all resize-none"
                  placeholder="Écrivez votre annonce ici..."
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setShowAnnounceModal(false)}
                  className="flex-1 py-4 rounded-2xl bg-muted/50 text-foreground font-bold hover:bg-muted transition-all"
                >
                  Annuler
                </button>
                <button 
                  onClick={handlePostAnnounce}
                  disabled={postingAnnounce || !announceContent}
                  className="flex-1 py-4 rounded-2xl bg-primary text-foreground font-bold hover:bg-primary/90 transition-all disabled:opacity-50"
                >
                  {postingAnnounce ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Publier"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

