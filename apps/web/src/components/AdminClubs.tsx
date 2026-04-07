'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, CheckCircle2, XCircle, Clock, Loader2, ShieldCheck, ExternalLink, Archive } from 'lucide-react'
import Image from 'next/image'

interface Club {
  id: string
  name: string
  university: string
  description: string
  logo_url: string | null
  status: 'pending' | 'active' | 'suspended'
  created_by: string
  created_at: string
}

export default function AdminClubs() {
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchClubs()
  }, [])

  const fetchClubs = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('clubs')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching clubs:', error)
    else setClubs(data || [])
    setLoading(false)
  }

  const handleStatusChange = async (clubId: string, newStatus: string) => {
    setUpdating(clubId)
    const club = clubs.find(c => c.id === clubId)
    if (!club) return

    const { error } = await supabase
      .from('clubs')
      .update({ status: newStatus })
      .eq('id', clubId)
    
    if (error) {
      alert('Erreur lors du changement de statut.')
    } else {
      // Send notification to creator
      await supabase.from('notifications').insert({
        user_id: club.created_by,
        title: newStatus === 'active' ? 'Félicitations ! Club Approuvé' : 'Mise à jour de votre Club',
        content: newStatus === 'active' 
          ? `Votre club "${club.name}" a été validé par l'administration. Il est désormais visible par tous.`
          : `Le statut de votre club "${club.name}" a été changé en : ${newStatus}.`,
        type: newStatus === 'active' ? 'success' : 'info',
        link: `/clubs`
      })

      // If approved, make creator an active member if not already
      if (newStatus === 'active') {
        await supabase.from('club_members').upsert({
          club_id: clubId,
          user_id: club.created_by,
          status: 'active'
        }, { onConflict: 'club_id,user_id' })
      }

      setClubs(clubs.map(c => c.id === clubId ? { ...c, status: newStatus as any } : c))
    }
    setUpdating(null)
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Modération des Clubs</h1>
          <p className="text-muted-foreground text-sm">Validez les nouveaux clubs et gérez les associations existantes.</p>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-3xl bg-emerald-500/5 border border-emerald-500/10">
           <ShieldCheck className="w-5 h-5 text-emerald-500" />
           <div className="text-xs font-bold text-emerald-200 uppercase tracking-widest">
             {clubs.filter(c => c.status === 'pending').length} Demandes en attente
           </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {clubs.map((club) => (
            <div key={club.id} className="group bg-white/[0.02] border border-border rounded-[2rem] p-6 hover:bg-muted/40 transition-all flex flex-col md:flex-row items-start md:items-center gap-6 relative overflow-hidden">
              {/* Status Indicator Bar */}
              <div className={`absolute top-0 left-0 w-1 h-full ${
                club.status === 'pending' ? 'bg-amber-500' : 
                club.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'
              }`} />

              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/5 flex items-center justify-center overflow-hidden relative">
                {club.logo_url ? (
                  <Image src={club.logo_url} alt={club.name} fill className="object-cover" />
                ) : (
                  <Users className="w-10 h-10 text-white/10" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-white">{club.name}</h3>
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                    club.status === 'pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                    club.status === 'active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                    'bg-red-500/10 border-red-500/20 text-red-400'
                  }`}>
                    {club.status}
                  </span>
                </div>
                <div className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-3">{club.university}</div>
                <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl leading-relaxed italic">
                  "{club.description}"
                </p>
              </div>

              <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto">
                {updating === club.id ? (
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground/50 mx-auto" />
                ) : (
                  <>
                    {club.status !== 'active' && (
                      <button 
                        onClick={() => handleStatusChange(club.id, 'active')}
                        className="flex-1 md:w-32 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 hover:bg-emerald-600 hover:text-white transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Valider
                      </button>
                    )}
                    {club.status === 'active' && (
                      <button 
                        onClick={() => handleStatusChange(club.id, 'suspended')}
                        className="flex-1 md:w-32 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-600/10 text-red-400 text-xs font-bold border border-red-500/20 hover:bg-red-600 hover:text-white transition-all"
                      >
                        <Archive className="w-4 h-4" /> Suspendre
                      </button>
                    )}
                    {club.status === 'pending' && (
                      <button 
                        onClick={() => handleStatusChange(club.id, 'suspended')}
                        className="flex-1 md:w-32 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 text-muted-foreground text-xs font-bold border border-white/10 hover:bg-red-600/10 hover:text-red-400 transition-all opacity-50 hover:opacity-100"
                      >
                        <XCircle className="w-4 h-4" /> Rejeter
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
          {clubs.length === 0 && (
            <div className="text-center py-32 bg-white/[0.01] border-2 border-dashed border-white/5 rounded-[3rem]">
              <Clock className="w-12 h-12 text-white/5 mx-auto mb-4" />
              <div className="text-xs font-black text-white/10 uppercase tracking-widest">
                Aucun club enregistré sur le campus
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

