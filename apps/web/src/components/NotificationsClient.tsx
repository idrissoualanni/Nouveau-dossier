'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import {
  Heart, UserPlus, Calendar, Award, MessageCircle,
  HelpCircle, Bell, Check
} from 'lucide-react'
import { cn } from '@/lib/utils'
function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "à l'instant"
  if (mins < 60) return `il y a ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `il y a ${hours}h`
  const days = Math.floor(hours / 24)
  return `il y a ${days}j`
}

interface Notification {
  id: string
  title: string
  content: string
  type: string
  is_read: boolean
  link: string | null
  created_at: string
}

const TYPE_ICON: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  like:       Heart,
  follow:     UserPlus,
  club_event: Calendar,
  badge:      Award,
  message:    MessageCircle,
  help:       HelpCircle,
}

const TABS = [
  { id: 'all',      label: 'Toutes' },
  { id: 'unread',   label: 'Non lues' },
  { id: 'follow',   label: 'Reseau' },
  { id: 'message',  label: 'Messages' },
  { id: 'badge',    label: 'Succes' },
]

function groupByDay(notifications: Notification[]) {
  const now = new Date()
  const today: Notification[] = []
  const yesterday: Notification[] = []
  const week: Notification[] = []
  const older: Notification[] = []

  notifications.forEach(n => {
    const d = new Date(n.created_at)
    const diffMs = now.getTime() - d.getTime()
    const diffDays = diffMs / (1000 * 60 * 60 * 24)
    if (diffDays < 1) today.push(n)
    else if (diffDays < 2) yesterday.push(n)
    else if (diffDays < 7) week.push(n)
    else older.push(n)
  })

  return { today, yesterday, week, older }
}

export default function NotificationsClient() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const router = useRouter()

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    fetchNotifications()

    const channel = supabase
      .channel('notifications_page')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, payload => {
        setNotifications(prev => [payload.new as Notification, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const fetchNotifications = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100)
    setNotifications((data as Notification[]) || [])
    setLoading(false)
  }

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const handleClick = async (n: Notification) => {
    if (!n.is_read) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', n.id)
      setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, is_read: true } : x))
    }
    if (n.link) router.push(n.link)
  }

  // Tab filter
  const filtered = notifications.filter(n => {
    if (tab === 'all')    return true
    if (tab === 'unread') return !n.is_read
    if (tab === 'follow') return ['follow', 'like'].includes(n.type)
    return n.type === tab
  })

  const unreadCount = notifications.filter(n => !n.is_read).length
  const { today, yesterday, week, older } = groupByDay(filtered)

  const Section = ({ title, items }: { title: string; items: Notification[] }) => {
    if (items.length === 0) return null
    return (
      <div className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-2 px-1">{title}</p>
        <div className="space-y-1">
          {items.map(n => {
            const Icon = TYPE_ICON[n.type] ?? Bell
            return (
              <button
                key={n.id}
                onClick={() => handleClick(n)}
                className={cn(
                  'w-full flex items-start gap-3 px-4 py-3 rounded-xl text-left transition-all',
                  !n.is_read
                    ? 'bg-white/[0.02] border-l-2 border-primary hover:bg-muted/40'
                    : 'hover:bg-muted/30',
                  n.link ? 'cursor-pointer' : 'cursor-default'
                )}
              >
                <div className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
                  !n.is_read ? 'bg-primary/10' : 'bg-muted/40'
                )}>
                  <Icon className={cn('w-4 h-4', !n.is_read ? 'text-primary' : 'text-muted-foreground')} strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-semibold truncate', !n.is_read ? 'text-white' : 'text-muted-foreground')}>
                    {n.title}
                  </p>
                  {n.content && (
                    <p className="text-xs text-white/35 line-clamp-1 mt-0.5">{n.content}</p>
                  )}
                </div>
                <span className="text-[10px] text-muted-foreground/60 flex-shrink-0 mt-1">
                  {timeAgo(n.created_at)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-6 md:py-10 max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white uppercase italic tracking-tight">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-xs text-muted-foreground mt-0.5">{unreadCount} non lue{unreadCount > 1 ? 's' : ''}</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/40 border border-white/[0.07] text-xs text-muted-foreground hover:text-white hover:bg-white/[0.08] transition-all"
          >
            <Check className="w-3.5 h-3.5" strokeWidth={2} />
            Tout marquer comme lu
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-6">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
              tab === t.id
                ? 'bg-primary text-white border-primary/50'
                : 'bg-muted/40 text-muted-foreground border-white/[0.07] hover:text-white hover:bg-white/[0.08]'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl skeleton" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Bell className="w-8 h-8 text-white/15 mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-sm text-muted-foreground/70">Aucune notification dans cette categorie</p>
        </div>
      ) : (
        <>
          <Section title="Aujourd'hui" items={today} />
          <Section title="Hier" items={yesterday} />
          <Section title="Cette semaine" items={week} />
          <Section title="Plus ancien" items={older} />
        </>
      )}
    </div>
  )
}
