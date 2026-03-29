'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Users, CheckCircle2, XCircle, Loader2, 
  ShieldCheck, UserMinus, ArrowLeft, Calendar,
  Bell, Settings
} from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface Member {
  id: string
  status: 'pending' | 'active'
  user_id: string
  users: {
    full_name: string
    avatar_url: string | null
    university: string | null
    email: string
  }
}

export default function ManageClubDashboard() {
  const { id: clubId } = useParams()
  const router = useRouter()
  const [club, setClub] = useState<any>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchClubAndMembers()
  }, [clubId])

  const fetchClubAndMembers = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // 1. Fetch club and verify ownership
    const { data: clubData } = await supabase
      .from('clubs')
      .select('*')
      .eq('id', clubId)
      .single()

    if (!clubData || clubData.created_by !== user.id) {
      toast.error("Accès non autorisé")
      router.push(`/clubs/${clubId}`)
      return
    }
    setClub(clubData)

    // 2. Fetch members
    const { data: membersData } = await supabase
      .from('club_members')
      .select(`
        *,
        users!club_members_user_id_fkey(full_name, avatar_url, university, email)
      `)
      .eq('club_id', clubId)
    
    setMembers(membersData as any || [])
    setLoading(false)
  }

  const handleUpdateStatus = async (memberId: string, newStatus: string, userId: string) => {
    setProcessing(memberId)
    
    if (newStatus === 'rejected') {
      const { error } = await supabase
        .from('club_members')
        .delete()
        .eq('id', memberId)
      
      if (!error) {
        setMembers(prev => prev.filter(m => m.id !== memberId))
        toast.info("Demande refusée")
      }
    } else {
      const { error } = await supabase
        .from('club_members')
        .update({ status: newStatus })
        .eq('id', memberId)

      if (!error) {
        setMembers(prev => prev.map(m => m.id === memberId ? { ...m, status: newStatus as any } : m))
        toast.success("Membre approuvé !")
        
        // Notify student
        await supabase.from('notifications').insert({
          user_id: userId,
          title: `Bienvenue dans ${club.name} !`,
          content: `Votre demande d'adhésion a été acceptée par le responsable.`,
          type: 'success',
          link: `/clubs/${clubId}`
        })
      }
    }
    setProcessing(null)
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617]">
      <Loader2 className="w-10 h-10 text-primary animate-spin" />
    </div>
  )

  const pendingMembers = members.filter(m => m.status === 'pending')
  const activeMembers = members.filter(m => m.status === 'active')

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Navigation */}
        <Link 
          href={`/clubs/${clubId}`}
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Retour au profil du club
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight mb-2">
              Gestion du <span className="text-primary italic">Club</span>
            </h1>
            <p className="text-slate-500 font-medium">{club?.name} • Espace Responsable</p>
          </div>
          
          <div className="flex gap-3">
             <button className="p-3 rounded-2xl bg-white/5 text-slate-400 hover:text-white border border-white/5 transition-all">
                <Settings className="w-5 h-5" />
             </button>
             <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 text-white font-bold border border-white/10 hover:bg-white/10 transition-all">
                <Bell className="w-5 h-5 text-amber-400" />
                Diffuser une annonce
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Pending Approvals */}
            <section>
              <h2 className="text-sm font-black uppercase tracking-widest text-amber-500 mb-6 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Demandes en attente ({pendingMembers.length})
              </h2>
              
              <div className="space-y-4">
                {pendingMembers.map(member => (
                  <div 
                    key={member.id} 
                    className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center text-xl font-black text-slate-500">
                        {member.users.avatar_url ? (
                          <img src={member.users.avatar_url} className="w-full h-full object-cover" />
                        ) : member.users.full_name?.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-lg">{member.users.full_name}</h4>
                        <p className="text-sm text-slate-500 font-medium">{member.users.university}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleUpdateStatus(member.id, 'active', member.user_id)}
                        disabled={!!processing}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
                      >
                        {processing === member.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        Approuver
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(member.id, 'rejected', member.user_id)}
                        disabled={!!processing}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
                      >
                         <XCircle className="w-4 h-4" />
                         Refuser
                      </button>
                    </div>
                  </div>
                ))}
                
                {pendingMembers.length === 0 && (
                  <div className="py-12 text-center bg-white/[0.01] border border-dashed border-white/5 rounded-[2.5rem]">
                    <p className="text-slate-600 font-medium">Aucune nouvelle demande d'adhésion.</p>
                  </div>
                )}
              </div>
            </section>

            {/* Active Members */}
            <section>
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6">
                Membres actifs ({activeMembers.length})
              </h2>
              <div className="bg-slate-900/40 rounded-[2.5rem] border border-white/5 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-slate-600">Étudiant</th>
                      <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-slate-600">Rôle</th>
                      <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-slate-600">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {activeMembers.map(member => (
                      <tr key={member.id} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden flex items-center justify-center text-[10px] text-slate-500">
                              {member.users.avatar_url ? <img src={member.users.avatar_url} /> : member.users.full_name?.charAt(0)}
                            </div>
                            <span className="text-sm font-bold text-white/80">{member.users.full_name}</span>
                          </div>
                        </td>
                        <td className="px-8 py-4">
                           <span className="inline-flex px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-slate-500 font-black uppercase tracking-wider">Membre</span>
                        </td>
                        <td className="px-8 py-4">
                           <button className="text-red-500/40 hover:text-red-500 transition-colors">
                              <UserMinus className="w-4 h-4" />
                           </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
             <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                   <ShieldCheck className="w-24 h-24" />
                </div>
                <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                   <ShieldCheck className="w-6 h-6" />
                   Droits Responsable
                </h3>
                <p className="text-indigo-100/70 text-sm leading-relaxed mb-6">
                   Vous avez le contrôle total sur les adhésions, les événements et les annonces de ce club. 
                </p>
                <div className="space-y-3">
                   <div className="flex items-center gap-3 text-xs bg-black/10 p-3 rounded-2xl">
                      <Calendar className="w-4 h-4 shrink-0" />
                      Organiser une nouvelle rencontre
                   </div>
                   <div className="flex items-center gap-3 text-xs bg-black/10 p-3 rounded-2xl">
                      <Bell className="w-4 h-4 shrink-0" />
                      Notifications automatiques aux membres
                   </div>
                </div>
             </div>
             
             <div className="p-6 rounded-[2.5rem] bg-slate-900/50 border border-white/5">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 px-2">Statistiques de croissance</h4>
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/5 p-4 rounded-3xl">
                      <p className="text-white font-black text-2xl">{activeMembers.length}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-black">Membres</p>
                   </div>
                   <div className="bg-white/5 p-4 rounded-3xl">
                      <p className="text-amber-500 font-black text-2xl">{pendingMembers.length}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-black">En attente</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  )
}
