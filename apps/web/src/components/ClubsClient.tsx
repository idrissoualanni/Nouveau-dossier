'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, Plus, Search, Info, TrendingUp, Sparkles } from 'lucide-react'
import Link from 'next/link'

interface Club {
  id: string
  name: string
  description: string | null
  logo_url: string | null
  member_count: number
}

// Génère un gradient de bannière déterministe à partir du nom du club
const BANNER_GRADIENTS = [
  'from-violet-500 to-indigo-600',
  'from-blue-500 to-cyan-500',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-rose-500',
  'from-pink-500 to-violet-600',
  'from-amber-500 to-orange-600',
  'from-sky-500 to-blue-600',
  'from-green-500 to-emerald-600',
]

function getBannerGradient(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return BANNER_GRADIENTS[Math.abs(hash) % BANNER_GRADIENTS.length]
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

    if (!data || data.length === 0) {
      setClubs([
        { id: '1', name: 'Club Robotique', description: 'Innovation et construction de robots autonomes pour les compétitions nationales et internationales.', logo_url: null, member_count: 45 },
        { id: '2', name: 'Campus Sport', description: 'Toutes les activités sportives du campus : football, basket, tennis, natation et bien plus.', logo_url: null, member_count: 120 },
        { id: '3', name: 'Design Studio', description: 'Partagez vos créations graphiques, UI/UX et explorez les dernières tendances du design.', logo_url: null, member_count: 32 },
        { id: '4', name: 'Club Entrepreneuriat', description: 'Transformez vos idées en startups. Networking, mentorat et pitch d\'investisseurs.', logo_url: null, member_count: 67 },
        { id: '5', name: 'Arts & Culture', description: 'Théâtre, musique, poésie. Un espace de création et d\'expression artistique libre.', logo_url: null, member_count: 28 },
        { id: '6', name: 'Science & Recherche', description: 'Explorons ensemble les dernières avancées scientifiques à travers des conférences et TP.', logo_url: null, member_count: 54 },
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

  const totalMembers = clubs.reduce((sum, c) => sum + (c.member_count || 0), 0)

  return (
    <div className="min-h-screen bg-background pb-16">

      {/* ── Hero Header ── */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-primary text-sm font-semibold mb-3">
                <Sparkles className="w-4 h-4" />
                Vie étudiante
              </div>
              <h1 className="text-4xl font-extrabold text-foreground tracking-tight mb-2">
                Clubs & Associations
              </h1>
              <p className="text-muted-foreground text-lg max-w-lg">
                Rejoins des passionnés, développe tes compétences et participe à la vie du campus.
              </p>
            </div>

            <div className="flex items-center gap-6 shrink-0">
              {/* Stats */}
              <div className="hidden sm:flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-black text-foreground">{clubs.length}</div>
                  <div className="text-xs text-muted-foreground font-medium">Clubs actifs</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <div className="text-2xl font-black text-foreground">{totalMembers.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground font-medium">Membres</div>
                </div>
              </div>

              <Link
                href="/clubs/new"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" /> Créer un club
              </Link>
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un club…"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all"
            />
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
                <div className="h-24 bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-muted rounded-lg w-3/4" />
                  <div className="h-3 bg-muted/70 rounded-lg w-full" />
                  <div className="h-3 bg-muted/70 rounded-lg w-5/6" />
                  <div className="flex gap-2 pt-2">
                    <div className="flex-1 h-9 bg-muted rounded-xl" />
                    <div className="flex-1 h-9 bg-muted rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredClubs.length === 0 ? (
          <div className="text-center py-24">
            <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-foreground font-semibold mb-1">Aucun club trouvé</p>
            <p className="text-muted-foreground text-sm">Essaie un autre mot-clé ou crée ton club.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredClubs.map((club) => {
              const gradient = getBannerGradient(club.name)
              return (
                <div key={club.id} className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-border/80 transition-all duration-300 flex flex-col">

                  {/* Bannière couleur */}
                  <div className={`h-20 bg-gradient-to-br ${gradient} relative`}>
                    <div className="absolute inset-0 bg-black/10" />
                    {/* Avatar flottant */}
                    <div className="absolute -bottom-6 left-5">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} border-2 border-card flex items-center justify-center text-xl font-black text-white shadow-lg`}>
                        {club.name.charAt(0)}
                      </div>
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="flex-1 flex flex-col px-5 pt-9 pb-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                        {club.name}
                      </h3>
                      {club.member_count > 0 && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0 bg-muted px-2 py-0.5 rounded-full">
                          <Users className="w-3 h-3" />
                          {club.member_count}
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2 flex-1">
                      {club.description || "Aucune description pour ce club."}
                    </p>

                    <div className="flex gap-2">
                      <Link
                        href={`/clubs/${club.id}`}
                        className="flex-1 py-2 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-muted transition-all flex items-center justify-center"
                      >
                        Découvrir
                      </Link>
                      <button className="flex-1 py-2 rounded-xl bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20 transition-all border border-primary/20">
                        Rejoindre
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Info footer */}
        <div className="mt-12 p-5 rounded-2xl bg-muted/50 border border-border flex items-start gap-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Les clubs sont gérés par les étudiants eux-mêmes. Pour officialiser un club universitaire, il doit être approuvé par l&apos;administration de votre campus.
          </p>
        </div>
      </div>
    </div>
  )
}
