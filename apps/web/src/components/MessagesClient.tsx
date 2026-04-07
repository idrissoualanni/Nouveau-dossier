'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useSearchParams } from 'next/navigation'
import { Send, User as UserIcon, Loader2, MessageCircle, X } from 'lucide-react'
import { notifyNewMessage } from '@/app/actions/email-actions'

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  read: boolean
  created_at: string
}

interface Contact {
  id: string
  full_name: string
  avatar_url: string | null
  email?: string
  lastMessage?: Message
}

export default function MessagesClient() {
  const [currentUser, setCurrentUser] = useState<any>(null)
  
  // State pour la liste de gauche
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loadingContacts, setLoadingContacts] = useState(true)
  
  // State pour la conversation active
  const [activeContact, setActiveContact] = useState<Contact | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current
  const searchParams = useSearchParams()

  useEffect(() => {
    fetchSessionAndData()
  }, [])

  // Auto-scroll en bas de la conv
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Setup Realtime Subscription pour TOUS les messages entrants
  useEffect(() => {
    if (!currentUser) return

    const channel = supabase
      .channel(`global_messages_${currentUser.id}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `receiver_id=eq.${currentUser.id}` 
      }, (payload) => {
        const newMsg = payload.new as Message
        
        // Si c'est la conv active, on ajoute au flux
        if (activeContact && newMsg.sender_id === activeContact.id) {
          setMessages(prev => [...prev, newMsg])
          markAsRead(activeContact.id)
        }
        
        // On met à jour la liste des contacts pour le "dernier message"
        setContacts(prev => {
          const updated = [...prev]
          const contactIdx = updated.findIndex(c => c.id === newMsg.sender_id)
          if (contactIdx !== -1) {
            const contact = updated.splice(contactIdx, 1)[0]
            contact.lastMessage = newMsg
            return [contact, ...updated]
          }
          return updated
        })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser, activeContact])

  const fetchSessionAndData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setCurrentUser(user)

    // On récupère tous les messages envoyés ou reçus
    const { data: allMsgs } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false })

    if (allMsgs && allMsgs.length > 0) {
      // Extraction des contacts uniques
      const contactIds = new Set<string>()
      const recentContacts: Contact[] = []

      for (const msg of allMsgs) {
        const otherId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id
        if (!contactIds.has(otherId)) {
          contactIds.add(otherId)
          
          // Fetch le profil de l'autre
          const { data: profile } = await supabase
            .from('users')
            .select('full_name, avatar_url, email')
            .eq('id', otherId)
            .single()

          if (profile) {
            recentContacts.push({
              id: otherId,
              full_name: profile.full_name,
              avatar_url: profile.avatar_url,
              email: profile.email,
              lastMessage: msg
            })
          }
        }
      }
      setContacts(recentContacts)

      // Gérer l'ouverture par URL (?userId=UUID)
      const queryUserId = searchParams.get('userId')
      if (queryUserId) {
        let predefined = recentContacts.find(c => c.id === queryUserId)
        if (!predefined) {
          // fetch profil inconnu
          const { data: newProfile } = await supabase.from('users').select('full_name, avatar_url').eq('id', queryUserId).single()
          if (newProfile) {
            const newContact = { id: queryUserId, ...newProfile }
            setContacts([newContact, ...recentContacts])
            handleSelectContact(newContact)
          }
        } else {
          handleSelectContact(predefined)
        }
      } else if (recentContacts.length > 0) {
        // Selection par defaut du premier
        handleSelectContact(recentContacts[0])
      }
    } else {
      // Si aucun message, au moins vérifier l'URL
      const queryUserId = searchParams.get('userId')
      if (queryUserId) {
         const { data: newProfile } = await supabase.from('users').select('full_name, avatar_url').eq('id', queryUserId).single()
         if (newProfile) {
            const newContact = { id: queryUserId, ...newProfile }
            setContacts([newContact])
            handleSelectContact(newContact)
         }
      }
    }
    setLoadingContacts(false)
  }

  const handleSelectContact = async (contact: Contact) => {
    setActiveContact(contact)
    if (!currentUser) return

    // Load History
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${contact.id}),and(sender_id.eq.${contact.id},receiver_id.eq.${currentUser.id})`)
      .order('created_at', { ascending: true })

    if (data) setMessages(data)

    // Marquer comme lus
    markAsRead(contact.id)
  }

  const markAsRead = async (sender_id: string) => {
    if (!currentUser) return
    await supabase.from('messages').update({ read: true }).eq('sender_id', sender_id).eq('receiver_id', currentUser.id).eq('read', false)
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentUser || !activeContact) return

    const content = newMessage.trim()
    const payload = {
      sender_id: currentUser.id,
      receiver_id: activeContact.id,
      content,
      read: false
    }

    // Optimistic insert — UI immédiate sans attendre la DB
    const optimistic: Message = {
      id: `temp-${Date.now()}`,
      content,
      sender_id: currentUser.id,
      receiver_id: activeContact.id,
      read: false,
      created_at: new Date().toISOString()
    }
    setMessages(prev => [...prev, optimistic])
    setNewMessage('')

    setSending(true)
    const { data, error } = await supabase.from('messages').insert(payload).select().single()
    if (!error && data) {
      // Remplacer le message optimiste par le vrai (id DB)
      setMessages(prev => prev.map(m => m.id === optimistic.id ? data : m))

      // Notification Email par Resend
      if (activeContact.email) {
        notifyNewMessage(activeContact.email!, currentUser.user_metadata?.full_name || currentUser.email, content)
      }
    } else if (error) {
      // Rollback si erreur
      setMessages(prev => prev.filter(m => m.id !== optimistic.id))
    }
    setSending(false)
  }

  // Mobile Vue Control
  const isMobileDetailVisible = !!activeContact

  return (
    <div className="h-[calc(100vh-var(--topbar-height))] md:h-screen bg-background flex overflow-hidden max-w-7xl mx-auto">
      
      {/* Sidebar: Liste des contacts */}
      <div className={`w-full md:w-[350px] flex-shrink-0 border-r border-white/5 bg-background flex flex-col ${isMobileDetailVisible ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-white/5 bg-white/[0.02]">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <MessageCircle className="text-blue-400 w-5 h-5" />
            Discussions
          </h2>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
          {loadingContacts ? (
            <div className="space-y-1 p-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-2xl animate-pulse">
                  <div className="w-12 h-12 bg-white/10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-white/10 rounded-lg w-2/3" />
                    <div className="h-2.5 bg-white/5 rounded-lg w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground/70 text-sm">
              <MessageCircle className="w-8 h-8 mx-auto mb-3 opacity-20" />
              Aucune conversation.<br/>Allez sur le profil d'un étudiant pour lancer une discussion !
            </div>
          ) : (
            <div className="space-y-1">
              {contacts.map(contact => (
                <button
                  key={contact.id}
                  onClick={() => handleSelectContact(contact)}
                  className={`w-full p-3 flex items-center gap-3 rounded-2xl transition-all ${
                    activeContact?.id === contact.id ? 'bg-blue-500/10 border border-blue-500/20' : 'hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="w-12 h-12 bg-white/5 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
                    {contact.avatar_url ? (
                      <img src={contact.avatar_url} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <UserIcon className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className={`text-sm font-bold truncate ${activeContact?.id === contact.id ? 'text-blue-400' : 'text-white'}`}>
                        {contact.full_name}
                      </h4>
                      {contact.lastMessage && (
                        <span className="text-[10px] text-muted-foreground/70 shrink-0">
                          {new Date(contact.lastMessage.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                    {contact.lastMessage && (
                       <p className={`text-xs truncate ${!contact.lastMessage.read && contact.lastMessage.receiver_id === currentUser?.id ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                         {contact.lastMessage.sender_id === currentUser?.id ? 'Vous: ' : ''}{contact.lastMessage.content}
                       </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col bg-background relative ${!isMobileDetailVisible ? 'hidden md:flex' : 'flex'}`}>
        {!activeContact ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
             <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 ring-8 ring-white/[0.02]">
                <MessageCircle className="w-10 h-10 text-muted-foreground/50" />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">Vos Messages</h3>
             <p className="text-muted-foreground max-w-sm">Sélectionnez une conversation à gauche ou cherchez un étudiant pour commencer à discuter.</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="h-16 px-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveContact(null)}
                  className="md:hidden mr-2 p-2 bg-white/5 rounded-lg text-foreground/70"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="w-10 h-10 bg-blue-500/20 rounded-full overflow-hidden flex items-center justify-center text-blue-300">
                  {activeContact.avatar_url ? <img src={activeContact.avatar_url} className="w-full h-full object-cover" loading="lazy" /> : <UserIcon className="w-5 h-5" />}
                </div>
                <div>
                   <h3 className="font-bold text-white text-sm">{activeContact.full_name}</h3>
                   <span className="text-xs text-emerald-400 flex items-center gap-1">
                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                     {messages.length > 0 ? "En Ligne (Campus)" : "Nouveau contact"}
                   </span>
                </div>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar">
               {messages.map((msg, idx) => {
                 const isMe = msg.sender_id === currentUser?.id
                 const isLast = idx === messages.length - 1
                 return (
                   <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div 
                        className={`max-w-[75%] md:max-w-[60%] px-5 py-3 rounded-3xl ${
                          isMe 
                            ? 'bg-blue-600 text-white rounded-tr-sm shadow-xl shadow-blue-600/10' 
                            : 'bg-white/10 text-white/90 rounded-tl-sm'
                        }`}
                      >
                         <p className="text-[15px] leading-relaxed break-words">{msg.content}</p>
                      </div>
                      <span className={`text-[10px] text-muted-foreground/70 mt-1.5 px-2 ${isMe && msg.read && isLast ? 'text-blue-400 font-bold' : ''}`}>
                         {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         {isMe && isLast && (msg.read ? ' • Lu' : ' • Envoyé')}
                      </span>
                   </div>
                 )
               })}
               <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 md:p-6 bg-gradient-to-t from-background to-transparent">
               <form onSubmit={handleSendMessage} className="relative flex items-center">
                 <input
                   type="text"
                   autoFocus
                   value={newMessage}
                   onChange={e => setNewMessage(e.target.value)}
                   placeholder="Écrire un message..."
                   className="w-full bg-white/5 border border-white/10 rounded-full pl-6 pr-14 py-4 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 shadow-2xl backdrop-blur-md transition-all"
                 />
                 <button
                   type="submit"
                   disabled={!newMessage.trim() || sending}
                   className="absolute right-2 p-2.5 bg-blue-500 hover:bg-blue-400 text-white rounded-full transition-all disabled:opacity-50 disabled:hover:bg-blue-500 font-bold shadow-lg shadow-blue-500/25"
                 >
                   {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                 </button>
               </form>
            </div>
          </>
        )}
      </div>

    </div>
  )
}
