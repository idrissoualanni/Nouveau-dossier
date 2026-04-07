'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { GraduationCap, Search, Calendar, Clock, CheckCircle2, XCircle, MessageCircle, Video, Bot } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import JitsiMeeting from './JitsiMeeting'

interface TutoringSession {
  id: string
  subject: string
  description: string
  proposed_date: string
  status: 'pending' | 'accepted' | 'completed' | 'cancelled'
  mentor_id: string
  student_id: string
  mentor: { full_name: string; avatar_url: string | null; major: string | null }
  student: { full_name: string; avatar_url: string | null; major: string | null }
}

interface MentorProfile {
  id: string
  full_name: string
  avatar_url: string | null
  major: string | null
  skills: string[]
  reputation_points: number
}

export default function TutoringClient() {
  const [sessions, setSessions] = useState<TutoringSession[]>([])
  const [mentors, setMentors] = useState<MentorProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'browse' | 'my-requests' | 'my-mentoring'>('browse')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [activeMeeting, setActiveMeeting] = useState<TutoringSession | null>(null)
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null)
  
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current
  const router = useRouter()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setCurrentUserId(user.id)
      
      const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
      setCurrentUserProfile(profile)

      await fetchData(user.id)
    }
    init()
  }, [])

  const fetchData = async (userId: string) => {
    setLoading(true)
    
    // Fetch Potential Mentors (Students with high reputation or just other students for now)
    const { data: mentorsData } = await supabase
      .from('users')
      .select('id, full_name, avatar_url, major, skills, reputation_points')
      .neq('id', userId)
      .order('reputation_points', { ascending: false })
      .limit(10)

    setMentors(mentorsData || [])

    // Fetch My Sessions
    const { data: sessionsData } = await supabase
      .from('tutoring_sessions')
      .select(`
        *,
        mentor:mentor_id(full_name, avatar_url, major),
        student:student_id(full_name, avatar_url, major)
      `)
      .or(`mentor_id.eq.${userId},student_id.eq.${userId}`)
      .order('created_at', { ascending: false })

    setSessions(sessionsData as any || [])
    setLoading(false)
  }

  const handleRequestTutoring = async (mentorId: string) => {
    if (!currentUserId) return
    
    const subject = prompt("Sujet du tutorat (ex: Mathématiques, React, etc.)")
    if (!subject) return

    const { error } = await supabase.from('tutoring_sessions').insert({
      mentor_id: mentorId,
      student_id: currentUserId,
      subject,
      proposed_date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    })

    if (!error) {
      alert("Demande envoyée !")
      fetchData(currentUserId)
    }
  }

  const handleUpdateStatus = async (sessionId: string, status: string) => {
    const { error } = await supabase
      .from('tutoring_sessions')
      .update({ status })
      .eq('id', sessionId)
    
    if (!error && currentUserId) {
      fetchData(currentUserId)
    }
  }

  const filteredMentors = mentors.filter(m => 
    m.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.skills?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
    m.major?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto animate-pulse">
          {/* Header skeleton */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="space-y-3">
              <div className="h-8 bg-white/10 rounded-xl w-64" />
              <div className="h-4 bg-white/5 rounded-lg w-80" />
            </div>
            <div className="flex gap-2">
              <div className="h-10 w-28 bg-white/10 rounded-xl" />
              <div className="h-10 w-72 bg-white/5 rounded-2xl hidden sm:block" />
            </div>
          </div>
          {/* Search skeleton */}
          <div className="h-11 bg-white/5 rounded-2xl w-full max-w-md mb-8" />
          {/* Cards skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-muted/30 border border-border rounded-[2rem] p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-white/10 rounded-lg w-3/4" />
                    <div className="h-3.5 bg-white/5 rounded w-1/2" />
                    <div className="h-3 bg-white/5 rounded w-1/3" />
                  </div>
                </div>
                <div className="flex gap-1.5 mb-4">
                  {[1, 2, 3].map(j => <div key={j} className="h-6 w-16 bg-white/5 rounded-lg" />)}
                </div>
                <div className="h-11 bg-primary/5 border border-primary/10 rounded-2xl" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-6 pb-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <GraduationCap className="w-8 h-8 text-primary/90" />
              Tutorat Pair-à-Pair
            </h1>
            <p className="text-muted-foreground mt-1">Apprenez de vos pairs ou partagez votre savoir pour gagner de la réputation.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/ai-tutor" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2">
              <Bot className="w-4 h-4" />
              IA Aura
            </Link>

            <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5 hidden sm:flex">
              <button 
              onClick={() => setActiveTab('browse')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'browse' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:text-muted-foreground'}`}
            >
              Explorer
            </button>
            <button 
              onClick={() => setActiveTab('my-requests')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'my-requests' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:text-muted-foreground'}`}
            >
              Mes Demandes
            </button>
            <button 
              onClick={() => setActiveTab('my-mentoring')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'my-mentoring' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:text-muted-foreground'}`}
            >
              Mon Mentorat
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'browse' && (
          <div className="space-y-8">
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
              <input 
                type="text"
                placeholder="Rechercher une compétence ou un mentor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
              />
            </div>

            {/* Mentors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMentors.map(mentor => (
                <div key={mentor.id} className="bg-muted/30 border border-border rounded-[2rem] p-6 hover:border-primary/30 transition-all group">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center text-xl font-bold text-white shadow-xl overflow-hidden shadow-primary/10">
                      {mentor.avatar_url ? <img src={mentor.avatar_url} className="w-full h-full object-cover" loading="lazy" /> : mentor.full_name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-white text-lg">{mentor.full_name}</h3>
                      <p className="text-sm text-muted-foreground">{mentor.major}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        <span className="text-xs font-black text-amber-500/80 uppercase tracking-widest">{mentor.reputation_points} Points</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {mentor.skills?.slice(0, 3).map(skill => (
                        <span key={skill} className="px-2.5 py-1 rounded-lg bg-white/5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <button 
                      onClick={() => handleRequestTutoring(mentor.id)}
                      className="w-full py-3 rounded-2xl bg-primary/10 border border-primary/20 text-blue-400 text-sm font-bold hover:bg-primary hover:text-white transition-all shadow-lg"
                    >
                      Demander un tutorat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeTab === 'my-requests' || activeTab === 'my-mentoring') && (
          <div className="grid grid-cols-1 gap-4">
            {sessions
              .filter(s => activeTab === 'my-requests' ? s.student_id === currentUserId : s.mentor_id === currentUserId)
              .map(session => (
                <div key={session.id} className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-blue-400">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{session.subject}</h4>
                      <p className="text-sm text-muted-foreground">
                        {activeTab === 'my-requests' ? `Avec ${session.mentor?.full_name}` : `Pour ${session.student?.full_name}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-xs text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(session.proposed_date).toLocaleDateString()}
                    </div>
                    
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                      session.status === 'accepted' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                      session.status === 'pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                      'bg-white/5 border-white/10 text-muted-foreground/50'
                    }`}>
                      {session.status}
                    </span>

                    <div className="flex items-center gap-2">
                       {activeTab === 'my-mentoring' && session.status === 'pending' && (
                         <>
                           <button onClick={() => handleUpdateStatus(session.id, 'accepted')} className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all">
                             <CheckCircle2 className="w-5 h-5" />
                           </button>
                           <button onClick={() => handleUpdateStatus(session.id, 'cancelled')} className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all">
                             <XCircle className="w-5 h-5" />
                           </button>
                         </>
                       )}
                       {session.status === 'accepted' && (
                         <>
                           <button 
                             onClick={() => setActiveMeeting(session)}
                             className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-all flex items-center gap-2"
                           >
                             <Video className="w-4 h-4" />
                             Rejoindre l'appel
                           </button>
                           <button onClick={() => handleUpdateStatus(session.id, 'completed')} className="px-4 py-2 rounded-xl bg-primary/10 text-blue-400 text-xs font-bold hover:bg-primary hover:text-white transition-all">
                             Marquer fini
                           </button>
                         </>
                       )}
                       <Link href={`/messages?user=${activeTab === 'my-requests' ? session.mentor_id : session.student_id}`} className="p-2 rounded-xl bg-white/5 text-muted-foreground hover:text-white transition-all">
                         <MessageCircle className="w-5 h-5" />
                       </Link>
                    </div>
                  </div>
                </div>
              ))}
              
            {sessions.filter(s => activeTab === 'my-requests' ? s.student_id === currentUserId : s.mentor_id === currentUserId).length === 0 && (
              <div className="text-center py-20 bg-white/[0.01] border border-dashed border-white/5 rounded-[3rem]">
                <Clock className="w-12 h-12 text-white/10 mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune session en cours.</p>
              </div>
            )}
          </div>
        )}

        {activeMeeting && (
          <JitsiMeeting 
            roomName={activeMeeting.subject}
            userName={currentUserProfile?.full_name || 'Étudiant'}
            onClose={() => setActiveMeeting(null)}
          />
        )}
      </div>
    </div>
  )
}

