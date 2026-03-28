'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import ChatWindow from '@/components/ChatWindow'
import Link from 'next/link'
import { MessageSquare, ArrowRight } from 'lucide-react'

interface Conversation {
  user_id: string
  full_name: string
  avatar_url: string | null
  last_message?: string
  last_message_time?: string
}

export default function MessagesClient() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
        fetchConversations(user.id)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  const fetchConversations = async (userId: string) => {
    // This is a simplified fetch: get all users we've exchanged messages with
    const { data: sent } = await supabase.from('messages').select('receiver_id').eq('sender_id', userId)
    const { data: received } = await supabase.from('messages').select('sender_id').eq('receiver_id', userId)

    const userIds = new Set([
      ...(sent?.map(m => m.receiver_id) || []),
      ...(received?.map(m => m.sender_id) || [])
    ])

    if (userIds.size === 0) {
      setConversations([])
      return
    }

    const { data: users } = await supabase
      .from('users')
      .select('id, full_name, avatar_url')
      .in('id', Array.from(userIds))

    setConversations(users?.map(u => ({
      user_id: u.id,
      full_name: u.full_name,
      avatar_url: u.avatar_url,
    })) || [])
  }

  if (loading) return null

  return (
    <div className="min-h-screen bg-background pt-16 flex overflow-hidden">
      {/* Sidebar - Conversations List */}
      <div className={`w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-white/5 bg-slate-900/40 ${activeTab ? 'hidden md:flex' : 'flex'} flex-col`}>
        <div className="p-6 border-b border-white/5">
          <h1 className="text-xl font-bold text-white">Messages</h1>
          <p className="text-xs text-white/30 mt-1">Vos conversations récentes</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-10 text-center">
              <MessageSquare className="w-12 h-12 text-white/10 mx-auto mb-4" />
              <p className="text-white/30 text-sm">Aucune conversation</p>
              <Link href="/feed" className="flex items-center justify-center gap-1.5 text-blue-400 text-xs mt-4 hover:underline">
                Trouver des projets à discuter <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.user_id}
                onClick={() => setActiveTab(conv.user_id)}
                className={`w-full p-4 flex items-center gap-4 hover:bg-white/5 transition-all text-left ${
                  activeTab === conv.user_id ? 'bg-primary/10 border-r-2 border-primary/90' : ''
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center text-lg font-bold text-white flex-shrink-0 shadow-lg shadow-primary/10">
                  {conv.full_name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h3 className="text-sm font-semibold text-white truncate">{conv.full_name}</h3>
                    <span className="text-[10px] text-white/20">Aujourd&apos;hui</span>
                  </div>
                  <p className="text-xs text-white/30 truncate">Cliquez pour voir la discussion</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col ${!activeTab ? 'hidden md:flex' : 'flex'}`}>
        {activeTab && currentUserId ? (
          <ChatWindow
            activeUserId={activeTab}
            currentUserId={currentUserId}
            onClose={() => setActiveTab(null)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-background/20">
            <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
              <MessageSquare className="w-10 h-10 text-white/20" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Vos messages</h2>
            <p className="text-sm text-white/30 max-w-xs">
              Sélectionnez une conversation pour commencer à discuter avec d&apos;autres étudiants.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

