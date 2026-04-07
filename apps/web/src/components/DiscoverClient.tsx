'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Search, UserPlus, Check, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ROLE_LABELS } from '@/lib/constants'

interface Member {
  id: string
  full_name: string
  role: string
  university: string | null
  major: string | null
  avatar_url: string | null
  reputation_points: number
  is_open_to_work: boolean
  is_entrepreneur: boolean
}

const FILTERS = [
  { id: 'all',         label: 'Tous' },
  { id: 'dev',         label: 'Dev' },
  { id: 'design',      label: 'Design' },
  { id: 'finance',     label: 'Finance' },
  { id: 'marketing',   label: 'Marketing' },
  { id: 'ia',          label: 'IA' },
  { id: 'open',        label: 'Open to Work' },
  { id: 'dakar',       label: 'Dakar' },
  { id: 'abidjan',     label: 'Abidjan' },
  { id: 'bamako',      label: 'Bamako' },
  { id: 'douala',      label: 'Douala' },
]

const SORT_OPTIONS = [
  { id: 'recent',      label: 'Nouveaux membres' },
  { id: 'active',      label: 'Les plus actifs' },
  { id: 'university',  label: 'Meme universite' },
]

function repLevel(pts: number) {
  if (pts >= 1000) return { label: 'Legende',     color: 'text-rose-400 bg-rose-400/10 border-rose-400/20' }
  if (pts >= 500)  return { label: 'Mentor Elite', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' }
  if (pts >= 200)  return { label: 'Expert',       color: 'text-sky-400   bg-sky-400/10   border-sky-400/20' }
  if (pts >= 50)   return { label: 'Contributeur', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' }
  return                    { label: 'Novice',      color: 'text-muted-foreground bg-white/5 border-white/10' }
}

const PAGE_SIZE = 20

export default function DiscoverClient() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('recent')
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [following, setFollowing] = useState<Set<string>>(new Set())
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [myUniversity, setMyUniversity] = useState<string | null>(null)
  const [loadingFollow, setLoadingFollow] = useState<Set<string>>(new Set())

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(t)
  }, [query])

  // Init: get current user
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setCurrentUserId(user.id)

      const { data: profile } = await supabase
        .from('users')
        .select('university')
        .eq('id', user.id)
        .single()
      if (profile) setMyUniversity(profile.university)

      const { data: follows } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id)
      if (follows) setFollowing(new Set(follows.map(f => f.following_id)))
    }
    init()
  }, [])

  // Fetch members
  const fetchMembers = useCallback(async (reset = false) => {
    setLoading(true)
    const currentPage = reset ? 0 : page
    const from = currentPage * PAGE_SIZE
    const to = from + PAGE_SIZE - 1

    let q = supabase
      .from('users')
      .select('id, full_name, role, university, major, avatar_url, reputation_points, is_open_to_work, is_entrepreneur')
      .neq('role', 'admin')

    // Search filter
    if (debouncedQuery.trim()) {
      q = q.or(`full_name.ilike.%${debouncedQuery}%,university.ilike.%${debouncedQuery}%,major.ilike.%${debouncedQuery}%`)
    }

    // Category filters
    if (filter === 'open') {
      q = q.eq('is_open_to_work', true)
    } else if (filter === 'dakar') {
      q = q.ilike('location', '%Dakar%')
    } else if (filter === 'abidjan') {
      q = q.ilike('location', '%Abidjan%')
    } else if (filter === 'bamako') {
      q = q.ilike('location', '%Bamako%')
    } else if (filter === 'douala') {
      q = q.ilike('location', '%Douala%')
    } else if (['dev', 'design', 'finance', 'marketing', 'ia'].includes(filter)) {
      const map: Record<string, string> = { dev: 'Dev', design: 'Design', finance: 'Finance', marketing: 'Marketing', ia: 'IA' }
      q = q.ilike('major', `%${map[filter]}%`)
    }

    // Sort
    if (sort === 'active') {
      q = q.order('reputation_points', { ascending: false })
    } else if (sort === 'university' && myUniversity) {
      q = q.eq('university', myUniversity).order('created_at', { ascending: false })
    } else {
      q = q.order('created_at', { ascending: false })
    }

    const { data } = await q.range(from, to)
    const results = (data as Member[]) || []

    if (reset) {
      setMembers(results)
      setPage(1)
    } else {
      setMembers(prev => [...prev, ...results])
      setPage(p => p + 1)
    }
    setHasMore(results.length === PAGE_SIZE)
    setLoading(false)
  }, [debouncedQuery, filter, sort, page, myUniversity])

  useEffect(() => {
    fetchMembers(true)
  }, [debouncedQuery, filter, sort])

  const toggleFollow = async (targetId: string) => {
    if (!currentUserId || loadingFollow.has(targetId)) return
    setLoadingFollow(prev => new Set(prev).add(targetId))

    if (following.has(targetId)) {
      await supabase.from('follows').delete()
        .eq('follower_id', currentUserId).eq('following_id', targetId)
      setFollowing(prev => { const s = new Set(prev); s.delete(targetId); return s })
    } else {
      await supabase.from('follows').insert({ follower_id: currentUserId, following_id: targetId })
      setFollowing(prev => new Set(prev).add(targetId))
    }

    setLoadingFollow(prev => { const s = new Set(prev); s.delete(targetId); return s })
  }

  return (
    <div className="min-h-screen px-4 py-6 md:py-10 max-w-7xl mx-auto">

      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tight mb-1">
          Decouvrir
        </h1>
        <p className="text-sm text-muted-foreground">Trouve des etudiants, competences et universites</p>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" strokeWidth={1.75} />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher un etudiant, une competence, une universite..."
          className="w-full bg-muted/40 border border-white/[0.07] rounded-xl pl-11 pr-4 py-3 text-sm text-foreground placeholder-white/30 focus:outline-none focus:border-primary/50 focus:bg-muted/60 transition-all"
        />
      </div>

      {/* Filters + Sort row */}
      <div className="flex items-center gap-3 mb-6 overflow-x-auto scrollbar-hide pb-1">
        <div className="flex gap-2 flex-1 overflow-x-auto scrollbar-hide">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                filter === f.id
                  ? 'bg-primary text-white border-primary/50'
                  : 'bg-muted/40 text-muted-foreground border-white/[0.07] hover:text-white hover:bg-white/[0.08]'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        {/* Sort selector */}
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="flex-shrink-0 bg-muted/40 border border-white/[0.07] rounded-xl px-3 py-1.5 text-xs text-muted-foreground focus:outline-none focus:border-primary/50 transition-all"
          aria-label="Trier par"
        >
          {SORT_OPTIONS.map(o => (
            <option key={o.id} value={o.id} className="bg-background">{o.label}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading && members.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-muted/30 border border-border p-4 flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl skeleton" />
              <div className="w-24 h-3 rounded skeleton" />
              <div className="w-16 h-2 rounded skeleton" />
              <div className="w-20 h-6 rounded-full skeleton mt-1" />
            </div>
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground/70 text-sm">
          Aucun membre trouve pour cette recherche.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {members.map(member => {
              const level = repLevel(member.reputation_points)
              const isMe = member.id === currentUserId
              const isFollowing = following.has(member.id)
              const isLoading = loadingFollow.has(member.id)
              return (
                <div
                  key={member.id}
                  className="rounded-2xl bg-muted/30 border border-border p-4 flex flex-col items-center gap-2 hover:border-white/[0.12] hover:bg-muted/50 transition-all"
                >
                  <Link href={`/profile/${member.id}`} className="flex flex-col items-center gap-2 w-full group">
                    <Avatar className="w-14 h-14 rounded-2xl group-hover:ring-2 group-hover:ring-primary/40 transition-all">
                      {member.avatar_url && <AvatarImage src={member.avatar_url} alt={member.full_name} />}
                      <AvatarFallback className="bg-primary/20 text-primary font-bold text-base rounded-2xl">
                        {member.full_name?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-black text-white text-center line-clamp-1 group-hover:text-primary transition-colors">
                      {member.full_name}
                    </p>
                    <p className="text-[10px] text-muted-foreground text-center line-clamp-1 -mt-1">
                      {ROLE_LABELS[member.role] ?? member.role}
                      {member.university ? ` · ${member.university}` : ''}
                    </p>
                  </Link>

                  <span className={cn('text-[9px] font-semibold px-2 py-0.5 rounded-full border', level.color)}>
                    {level.label}
                  </span>

                  {!isMe && (
                    <button
                      onClick={() => toggleFollow(member.id)}
                      disabled={isLoading}
                      aria-label={isFollowing ? `Ne plus suivre ${member.full_name}` : `Suivre ${member.full_name}`}
                      className={cn(
                        'mt-1 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all w-full justify-center',
                        isFollowing
                          ? 'bg-muted/40 text-muted-foreground border-border hover:bg-red-500/10 hover:text-red-400 hover:border-red-400/20'
                          : 'bg-primary/10 text-primary border-primary/20 hover:bg-primary hover:text-white'
                      )}
                    >
                      {isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isFollowing ? (
                        <><Check className="w-3.5 h-3.5" /> Abonne·e</>
                      ) : (
                        <><UserPlus className="w-3.5 h-3.5" /> Suivre</>
                      )}
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {/* Load more */}
          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => fetchMembers(false)}
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-muted/40 border border-border text-sm text-muted-foreground hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Voir plus'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
