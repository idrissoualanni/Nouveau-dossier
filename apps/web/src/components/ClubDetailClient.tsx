'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, Calendar, MapPin, Share2, Shield, MessageSquare, ChevronLeft, Loader2, UserPlus, UserMinus, Check } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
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
}

export default function ClubDetailClient({ clubId }: { clubId: string }) {
  const [club, setClub] = useState<Club | null>(null)
  const [loading, setLoading] = useState(true)
  const [isMember, setIsMember] = useState(false)
  const [joining, setJoining] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchClub()
    checkMembership()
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

    const { data } = await supabase
      .from('club_members')
      .select('id')
      .eq('club_id', clubId)
      .eq('user_id', user.id)
      .maybeSingle()
    
    if (data) setIsMember(true)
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
        toast.info("Vous avez quitté le club")
      }
    } else {
      const { error } = await supabase
        .from('club_members')
        .insert({ club_id: clubId, user_id: user.id })
      
      if (!error) {
        setIsMember(true)
        toast.success("Bienvenue dans le club !")
        
        // Notify club admin (optional but good)
        await supabase.from('notifications').insert({
          user_id: club?.created_by,
          title: "Nouveau membre !",
          content: "Un étudiant vient de rejoindre votre club.",
          type: 'success'
        })
      }
    }
    setJoining(false)
  }

  const handleShare = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    toast.success("Lien du club copié !")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary/90 animate-spin" />
      </div>
    )
  }

  if (!club) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-2xl font-bold text-white mb-4">Club introuvable</h1>
        <Link href="/clubs" className="text-blue-400 hover:underline">Retour à la liste</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Back link */}
        <Link href="/clubs" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-8 group">
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Tous les clubs</span>
        </Link>

        {/* Hero Section */}
        <div className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-indigo-900/40 via-blue-900/20 to-background border border-white/5 mb-12">
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
          
          <div className="relative p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center md:items-end">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center text-4xl font-bold text-white shadow-2xl shadow-primary/20">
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
              <h1 className="text-4xl md:text-5xl font-black text-white mb-2 leading-tight">
                {club.name}
              </h1>
              <p className="text-white/40 max-w-2xl leading-relaxed italic">
                &quot;{club.description || "Inspirer, Créer, Partager."}&quot;
              </p>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleJoinLeave}
                disabled={joining}
                title={isMember ? "Quitter le club" : "Rejoindre le club"}
                className={`w-14 h-14 rounded-2xl font-bold transition-all shadow-xl flex items-center justify-center ${
                  isMember 
                    ? 'bg-white/5 text-rose-400 border border-white/10 hover:bg-rose-500/10' 
                    : 'bg-primary text-white hover:bg-primary/90 shadow-primary/20'
                }`}
              >
                {joining ? <Loader2 className="w-5 h-5 animate-spin" /> : isMember ? <UserMinus className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
              </button>
              
              <button 
                onClick={handleShare}
                title="Partager le club"
                className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-white/60 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition-all"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Tabs / Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <section>
              <h2 className="text-2xl font-bold text-white mb-6">À propos</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-white/60 leading-relaxed text-lg">
                  {club.description || "Ce club n'a pas encore ajouté de description détaillée. Contactez les administrateurs pour plus d'informations."}
                </p>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">Actualités & Événements</h2>
                <span className="text-xs text-white/20 font-medium">Bientôt disponible</span>
              </div>
              <div className="p-12 rounded-[2rem] border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-center">
                <Calendar className="w-12 h-12 text-white/5 mb-4" />
                <p className="text-white/20">Aucun événement prévu pour le moment.</p>
              </div>
            </section>
          </div>

          <div className="space-y-8">
             <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
                <h3 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" /> Membres du Bureau
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-blue-400 font-bold">A</div>
                    <div>
                      <div className="text-sm font-bold text-white">Admin Club</div>
                      <div className="text-[10px] text-white/40 uppercase tracking-widest">Président</div>
                    </div>
                  </div>
                </div>
                <button className="w-full mt-8 py-3 rounded-xl bg-white/5 text-white/60 text-xs font-bold hover:bg-white/10 transition-all">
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
                <button 
                  disabled={!isMember}
                  className="w-full py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   Ouvrir le chat
                </button>
             </div>
          </div>
        </div>

      </div>
    </div>
  )
}

