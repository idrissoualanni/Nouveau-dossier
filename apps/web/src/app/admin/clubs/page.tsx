'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Check, X, Loader2, ChevronLeft, Search } from 'lucide-react'
import Link from 'next/link'
import AdminGuard from '@/components/AdminGuard'

interface Club {
  id: string
  name: string
  university: string | null
  description: string | null
  status: string
  created_at: string
  created_by: string
}

export default function AdminClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const supabase = createClient()

  useEffect(() => {
    fetchClubs()
  }, [])

  const fetchClubs = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('clubs')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setClubs(data as Club[])
    setLoading(false)
  }

  const updateStatus = async (clubId: string, newStatus: string) => {
    const { error } = await supabase
      .from('clubs')
      .update({ status: newStatus })
      .eq('id', clubId)

    if (!error) {
      setClubs(clubs.map(c => c.id === clubId ? { ...c, status: newStatus } : c))

      if (newStatus === 'active') {
        const club = clubs.find(c => c.id === clubId)
        if (club?.created_by) {
          await supabase.from('users').update({ role: 'club_admin' }).eq('id', club.created_by)
        }
      }
    }
  }

  const filteredClubs = clubs.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.university?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminGuard>
      <div className="min-h-screen bg-background pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          
          <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group">
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Console Admin</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Modération des Clubs</h1>
              <p className="text-muted-foreground">Approuvez ou rejetez les demandes de création de clubs.</p>
            </div>
          </div>

          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par nom de club ou université..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-muted/40 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary/90 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredClubs.map((club) => (
                <div key={club.id} className="p-6 rounded-3xl bg-muted/30 border border-border/60 hover:bg-muted/30 transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-blue-400 font-bold text-xl">
                        {club.name?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">{club.name}</h3>
                        <p className="text-xs text-muted-foreground/70">{club.university}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {club.status === 'pending' ? (
                        <>
                          <button 
                            onClick={() => updateStatus(club.id, 'active')}
                            className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all"
                            title="Approuver"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => updateStatus(club.id, 'suspended')}
                            className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                            title="Rejeter"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                          club.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {club.status}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-6">
                    {club.description || "Aucune description fournie."}
                  </p>
                  <div className="text-[10px] text-muted-foreground/50 uppercase tracking-widest">
                    Créé le {new Date(club.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
          {filteredClubs.length === 0 && !loading && (
            <div className="p-20 text-center text-muted-foreground/50 italic bg-muted/20 border border-dashed border-border/60 rounded-[2rem]">
              Aucun club trouvé ou en attente.
            </div>
          )}
        </div>
      </div>
    </AdminGuard>
  )
}

