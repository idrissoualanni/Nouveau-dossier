'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'

interface Message {
  id: string
  content: string
  sender_id: string
  created_at: string
}

interface User {
  id: string
  full_name: string
  avatar_url: string | null
}

export default function ChatWindow({
  activeUserId,
  currentUserId,
  onClose,
}: {
  activeUserId: string
  currentUserId: string
  onClose?: () => void
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [recipient, setRecipient] = useState<User | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchRecipient()
    fetchMessages()

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat_${currentUserId}_${activeUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${activeUserId},receiver_id=eq.${currentUserId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message])
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${currentUserId},receiver_id=eq.${activeUserId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [activeUserId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchRecipient = async () => {
    const { data } = await supabase
      .from('users')
      .select('id, full_name, avatar_url')
      .eq('id', activeUserId)
      .single()
    if (data) setRecipient(data)
  }

  const fetchMessages = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${activeUserId}),and(sender_id.eq.${activeUserId},receiver_id.eq.${currentUserId})`)
      .order('created_at', { ascending: true })

    setMessages(data || [])
    setLoading(false)
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    const { error } = await supabase.from('messages').insert({
      sender_id: currentUserId,
      receiver_id: activeUserId,
      content: newMessage.trim(),
    })

    if (!error) {
      setNewMessage('')
    }
  }

  return (
    <div className="flex flex-col h-full bg-muted/30 backdrop-blur-sm border-l border-white/5">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center gap-3">
        {onClose && (
          <button onClick={onClose} className="md:hidden p-1 text-muted-foreground hover:text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
          {recipient?.full_name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">{recipient?.full_name}</h3>
          <p className="text-xs text-blue-400 font-medium">En ligne</p>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-6 h-6 border-2 border-primary/90 border-t-transparent rounded-full" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-muted-foreground/50 text-sm mt-10">Envoyez votre premier message !</p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                  msg.sender_id === currentUserId
                    ? 'bg-primary text-white rounded-tr-none shadow-lg shadow-primary/10'
                    : 'bg-white/5 text-white/80 rounded-tl-none border border-white/5'
                }`}
              >
                {msg.content}
                <p className={`text-[10px] mt-1.5 ${msg.sender_id === currentUserId ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 bg-background/50 border-t border-white/5">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Écrire un message..."
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white hover:from-primary/90 hover:to-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-primary/20"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  )
}

