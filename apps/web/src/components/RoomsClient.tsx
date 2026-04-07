'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Video, Plus, Loader2, Users, Search, DoorOpen } from 'lucide-react'
import { toast } from 'sonner'

interface Room {
  id: string
  name: string
  topic: string
  description: string | null
  created_at: string
  participants_count: number
  users: {
    full_name: string
    avatar_url: string | null
  }
}

export default function RoomsClient() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [creating, setCreating] = useState(false)

  // Form State
  const [newName, setNewName] = useState('')
  const [newTopic, setNewTopic] = useState('')
  const [newDesc, setNewDesc] = useState('')

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchRooms()
  }, [])

  const fetchRooms = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('study_rooms')
      .select('*, users(full_name, avatar_url)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
    
    if (data) setRooms(data as any)
    setLoading(false)
  }

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error('Vous devez être connecté pour créer une salle.')
      setCreating(false)
      return
    }

    // Convert room name to a URL friendly slug for Jitsi
    const roomSlug = newName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.random().toString(36).substring(2, 6)

    const { data, error } = await supabase
      .from('study_rooms')
      .insert({
        name: roomSlug,
        topic: newTopic,
        description: newDesc,
        created_by: user.id
      })
      .select()
      .single()

    if (!error && data) {
      toast.success('Salle créée avec succès !')
      router.push(`/rooms/${data.name}`)
    } else {
      toast.error('Erreur lors de la création de la salle.')
      setCreating(false)
    }
  }

  const filteredRooms = rooms.filter(r => 
    r.topic.toLowerCase().includes(search.toLowerCase()) || 
    (r.description && r.description.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="min-h-screen bg-background pt-6 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 relative z-10">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight mb-2 flex items-center gap-4">
              <span className="p-3 rounded-2xl bg-blue-500/10 border border-indigo-500/20 text-blue-400">
                <Video className="w-8 h-8" />
              </span>
              Salles d'Étude
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg mt-4">
              Rejoignez une session de tutorat ou créez simplement un espace de coworking pour réviser à plusieurs en visioconférence.
            </p>
          </div>

          <button 
            onClick={() => setShowCreateForm(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-500/20"
          >
            <Plus className="w-5 h-5" />
            Créer une salle
          </button>
        </div>

        {/* Search & Filters */}
        <div className="mb-10 max-w-2xl relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/70" />
          <input 
            type="text"
            placeholder="Rechercher par matière, sujet (ex: React, Algo, Droit...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-muted/30 border border-border rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all"
          />
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
            <Video className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Aucune salle active</h3>
            <p className="text-muted-foreground mb-6">Soyez le premier à lancer une session d'étude !</p>
            <button 
              onClick={() => setShowCreateForm(true)}
              className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-medium transition-all"
            >
              Lancer une salle
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map(room => (
              <div key={room.id} className="bg-muted/30 border border-border hover:border-indigo-500/30 rounded-3xl p-6 transition-all group relative overflow-hidden flex flex-col">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors" />
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-black uppercase tracking-wider rounded-lg border border-indigo-500/20">
                    {room.topic}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    En direct
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 relative z-10 group-hover:text-blue-300 transition-colors line-clamp-1">
                  {room.name.replace(/-[a-z0-9]{4}$/, '').replace(/-/g, ' ')}
                </h3>
                
                <p className="text-sm text-muted-foreground mb-6 line-clamp-2 flex-grow relative z-10">
                  {room.description || "Rejoignez-nous pour étudier ensemble !"}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-900 overflow-hidden flex items-center justify-center">
                      {room.users.avatar_url ? (
                        <img src={room.users.avatar_url} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px] font-bold text-indigo-200">{room.users.full_name.charAt(0)}</span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">{room.users.full_name.split(' ')[0]}</span>
                  </div>

                  <Link 
                    href={`/rooms/${room.name}`}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl text-sm font-bold transition-all"
                  >
                    <DoorOpen className="w-4 h-4" /> Rejoindre
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Room Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateForm(false)} />
            <div className="relative w-full max-w-lg bg-muted/30 border border-border rounded-3xl p-8 shadow-2xl animate-fade-in-up">
              <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                <Video className="w-6 h-6 text-blue-400" />
                Démarrer une salle
              </h2>
              
              <form onSubmit={handleCreateRoom} className="space-y-5">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Titre de la salle</label>
                  <input 
                    required
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50"
                    placeholder="ex: Révision Algo Avancée"
                    maxLength={50}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Matière / Sujet</label>
                  <input 
                    required
                    value={newTopic}
                    onChange={e => setNewTopic(e.target.value)}
                    className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50"
                    placeholder="ex: Informatique, Droit, Design..."
                    maxLength={30}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 px-1">Description (Optionnel)</label>
                  <textarea 
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    rows={3}
                    className="w-full bg-muted/50 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50"
                    placeholder="Qu'allez-vous étudier ?"
                    maxLength={200}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 bg-muted/50 text-white p-4 rounded-2xl font-bold hover:bg-slate-700 transition-all"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    disabled={creating || !newName.trim() || !newTopic.trim()}
                    className="flex-1 bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-500 transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50"
                  >
                    {creating ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Lancer le direct'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
