'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, Plus, Search, Info } from 'lucide-react'
import Link from 'next/link'

interface Club {
  id: string
  name: string
  description: string | null
  logo_url: string | null
  member_count: number
}

export default function ClubsClient() {
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    fetchClubs()
  }, [])

  const fetchClubs = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('clubs')
      .select('*')
      .order('name', { ascending: true })
    
    // For this prototype, if no clubs exist, let's show some placeholders
    if (!data || data.length === 0) {
      setClubs([
        { id: '1', name: 'Club Robotique', description: 'Innovation et construction de robots autonomes.', logo_url: null, member_count: 45 },
        { id: '2', name: 'Campus Sport', description: 'Toutes les activités sportives du campus.', logo_url: null, member_count: 120 },
        { id: '3', name: 'Design Studio', description: 'Partagez vos créations graphiques et UI/UX.', logo_url: null, member_count: 32 },
      ])
    } else {
      setClubs(data as Club[])
    }
    setLoading(false)
  }

  const filteredClubs = clubs.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Clubs Campus</h1>
            <p className="text-white/40">Rejoins des passionnés et participe à la vie étudiante.</p>
          </div>
          <Link 
            href="/clubs/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            <Plus className="w-5 h-5" /> Créer un club
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un club (ex: Robotique, Sport...)"
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 animate-pulse">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-white/10 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-white/10 rounded-lg w-3/4" />
                    <div className="h-3 bg-white/5 rounded-lg w-1/3" />
                  </div>
                </div>
                <div className="space-y-2 mb-6">
                  <div className="h-3 bg-white/5 rounded-lg w-full" />
                  <div className="h-3 bg-white/5 rounded-lg w-5/6" />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 h-9 bg-white/5 rounded-xl" />
                  <div className="flex-1 h-9 bg-primary/5 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClubs.map((club) => (
              <div key={club.id} className="group relative bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 hover:bg-white/[0.05] transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-indigo-500/10">
                    {club.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate group-hover:text-blue-400 transition-colors">{club.name}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-blue-400/60 font-medium">
                      <Users className="w-3 h-3" />
                      {club.member_count} membres
                    </div>
                  </div>
                </div>
                <p className="text-sm text-white/40 leading-relaxed mb-6 line-clamp-2">
                  {club.description || "Aucune description fournie pour ce club."}
                </p>
                <div className="flex gap-2">
                  <Link href={`/clubs/${club.id}`} className="flex-1 py-2 rounded-xl bg-white/5 text-white text-sm font-medium hover:bg-white/10 transition-all border border-white/5 flex items-center justify-center">
                    Découvrir
                  </Link>
                  <button className="flex-1 py-2 rounded-xl bg-primary/10 text-blue-300 text-sm font-medium hover:bg-primary/20 transition-all border border-primary/20">
                    S&apos;inscrire
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info */}
        <div className="mt-16 p-6 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-4">
          <Info className="w-6 h-6 text-blue-400 flex-shrink-0" />
          <p className="text-sm text-blue-100/40 leading-relaxed">
            Les clubs sont gérés par les étudiants eux-mêmes. Pour officiellement lister un club universitaire, celui-ci doit être approuvé par l&apos;administration de votre campus.
          </p>
        </div>
      </div>
    </div>
  )
}

