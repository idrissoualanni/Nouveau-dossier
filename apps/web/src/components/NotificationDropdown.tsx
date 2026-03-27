'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Bell, X, Check, Info, AlertTriangle, CheckCircle, Calendar as CalendarIcon, MessageCircle } from 'lucide-react'
import Link from 'next/link'

interface Notification {
  id: string
  title: string
  content: string
  type: string
  is_read: boolean
  link: string | null
  created_at: string
}

export default function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    fetchNotifications()

    // Real-time subscription
    const channel = supabase
      .channel('notifications_changes')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'notifications' 
      }, (payload) => {
        setNotifications(prev => [payload.new as Notification, ...prev])
        setUnreadCount(prev => prev + 1)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchNotifications = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (data) {
      setNotifications(data)
      setUnreadCount(data.filter(n => !n.is_read).length)
    }
  }

  const markAsRead = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)

    if (!error) {
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-emerald-400" />
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-400" />
      case 'error': return <X className="w-4 h-4 text-rose-400" />
      case 'message': return <MessageCircle className="w-4 h-4 text-blue-400" />
      case 'event': return <CalendarIcon className="w-4 h-4 text-indigo-400" />
      default: return <Info className="w-4 h-4 text-blue-400" />
    }
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-950">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in-up">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Notifications</h3>
              <button onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-8 h-8 text-white/5 mx-auto mb-2" />
                  <p className="text-xs text-white/30 font-medium font-bold italic">Aucune notification</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-4 hover:bg-white/[0.02] transition-colors relative group ${!n.is_read ? 'bg-blue-500/5' : ''}`}
                    >
                      <div className="flex gap-3">
                        <div className="mt-0.5">{getIcon(n.type)}</div>
                        <div className="flex-1">
                          <p className={`text-xs font-bold mb-0.5 ${!n.is_read ? 'text-white' : 'text-white/60'}`}>{n.title}</p>
                          <p className="text-[11px] text-white/40 leading-relaxed line-clamp-2">{n.content}</p>
                          <p className="text-[9px] text-white/20 mt-2 font-bold uppercase">{new Date(n.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      {!n.is_read && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); markAsRead(n.id) }}
                          className="absolute top-4 right-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Marquer comme lu"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      
                      {n.link && (
                        <Link 
                          href={n.link} 
                          onClick={() => setIsOpen(false)}
                          className="absolute inset-0 z-10"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
