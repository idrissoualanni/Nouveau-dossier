'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface LeaderUser {
  id: string
  full_name: string
  university: string | null
  major: string | null
  avatar_url: string | null
  reputation_points: number
}

const FILTERS = [
  { id: 'global',     label: 'Global' },
  { id: 'university', label: 'Mon universite' },
  { id: 'major',      label: 'Mon domaine' },
]

export default function LeaderboardClient() {
  const [users, setUsers] = useState<LeaderUser[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('global')
  const [currentUser, setCurrentUser] = useState<LeaderUser & { rank: number } | null>(null)
  const [myProfile, setMyProfile] = useState<{ id: string; university: string | null; major: string | null } | null>(null)

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: profile } = await supabase
        .from('users')
        .select('id, university, major')
        .eq('id', user.id)
        .single()
      if (profile) setMyProfile(profile)
    }
    init()
  }, [])

  useEffect(() => {
    if (!myProfile && filter !== 'global') return
    fetchLeaderboard()
  }, [filter, myProfile])

  const fetchLeaderboard = async () => {
    setLoading(true)
    let q = supabase
      .from('users')
      .select('id, full_name, university, major, avatar_url, reputation_points')
      .neq('role', 'admin')
      .order('reputation_points', { ascending: false })
      .limit(50)

    if (filter === 'university' && myProfile?.university) {
      q = q.eq('university', myProfile.university)
    } else if (filter === 'major' && myProfile?.major) {
      q = q.ilike('major', `%${myProfile.major}%`)
    }

    const { data } = await q
    const results = (data as LeaderUser[]) || []
    setUsers(results)

    // Find current user rank
    if (myProfile) {
      const rank = results.findIndex(u => u.id === myProfile.id)
      if (rank !== -1) {
        setCurrentUser({ ...results[rank], rank: rank + 1 })
      } else {
        // User is outside top 50 — fetch their own data
        const { data: me } = await supabase
          .from('users')
          .select('id, full_name, university, major, avatar_url, reputation_points')
          .eq('id', myProfile.id)
          .single()
        if (me) {
          // Count users with more points to estimate rank
          const { count } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .gt('reputation_points', (me as LeaderUser).reputation_points)
          setCurrentUser({ ...(me as LeaderUser), rank: (count ?? 50) + 1 })
        }
      }
    }
    setLoading(false)
  }

  const top3 = users.slice(0, 3)
  const rest = users.slice(3)
  const isInTop = currentUser ? currentUser.rank <= 20 : false

  const medalColor = (rank: number) => {
    if (rank === 1) return 'text-amber-400'
    if (rank === 2) return 'text-muted-foreground'
    return 'text-amber-700'
  }

  const podiumOrder = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3

  return (
    <div className="min-h-screen px-4 py-6 md:py-10 max-w-4xl mx-auto pb-32">

      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tight mb-1">
          Classement
        </h1>
        <p className="text-sm text-muted-foreground">Les etudiants les plus actifs du reseau</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-8 overflow-x-auto scrollbar-hide pb-1">
        {FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-all',
              filter === f.id
                ? 'bg-primary text-white border-primary/50'
                : 'bg-muted/40 text-muted-foreground border-white/[0.07] hover:text-white hover:bg-white/[0.08]'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl skeleton" />
          ))}
        </div>
      ) : (
        <>
          {/* Podium top 3 */}
          {top3.length >= 3 && (
            <div className="flex items-end justify-center gap-4 mb-10">
              {podiumOrder.map((user, i) => {
                const rank = users.indexOf(user) + 1
                const isCenter = rank === 1
                return (
                  <Link
                    key={user.id}
                    href={`/profile/${user.id}`}
                    className={cn(
                      'flex flex-col items-center gap-2 group',
                      isCenter ? 'order-2' : i === 0 ? 'order-1' : 'order-3'
                    )}
                  >
                    <span className={cn('text-2xl font-black', medalColor(rank))}>
                      #{rank}
                    </span>
                    <Avatar className={cn(
                      'rounded-2xl ring-2 transition-all group-hover:scale-105',
                      rank === 1 ? 'w-20 h-20 ring-amber-400/50' :
                      rank === 2 ? 'w-16 h-16 ring-slate-400/50' :
                      'w-14 h-14 ring-amber-700/50'
                    )}>
                      {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
                      <AvatarFallback className="bg-primary/20 text-primary font-bold">
                        {user.full_name?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <p className={cn('font-black text-white group-hover:text-primary transition-colors',
                        isCenter ? 'text-sm' : 'text-xs'
                      )}>
                        {user.full_name}
                      </p>
                      <p className={cn('font-black', medalColor(rank), isCenter ? 'text-base' : 'text-sm')}>
                        {user.reputation_points} pts
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          {/* List rank 4+ */}
          <div className="space-y-2">
            {rest.map((user, i) => {
              const rank = i + 4
              const isMe = user.id === myProfile?.id
              return (
                <Link
                  key={user.id}
                  href={`/profile/${user.id}`}
                  className={cn(
                    'flex items-center gap-4 px-4 py-3 rounded-xl transition-all',
                    isMe
                      ? 'bg-primary/5 border border-primary/20'
                      : 'bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] hover:bg-muted/40'
                  )}
                >
                  <span className="w-8 text-center text-sm font-black text-muted-foreground">
                    {rank}
                  </span>
                  <Avatar className="w-8 h-8 rounded-xl flex-shrink-0">
                    {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
                    <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                      {user.full_name?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{user.full_name}</p>
                    {user.university && (
                      <p className="text-[10px] text-white/35 truncate">{user.university}</p>
                    )}
                  </div>
                  <span className="text-sm font-black text-muted-foreground flex-shrink-0">
                    {user.reputation_points} <span className="text-[10px] font-medium">pts</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </>
      )}

      {/* Fixed bottom bar — if user is outside visible top */}
      {currentUser && !isInTop && (
        <div className="fixed bottom-[var(--bottom-nav-height)] md:bottom-0 left-0 md:left-[var(--sidebar-width)] right-0 z-30 px-4 py-3 bg-background/90 backdrop-blur-md border-t border-border">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-muted-foreground">Votre rang</span>
              <span className="text-sm font-black text-white">#{currentUser.rank}</span>
            </div>
            <span className="text-sm font-black text-muted-foreground">
              {currentUser.reputation_points} <span className="text-[10px] font-medium">pts</span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
