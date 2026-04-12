'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Users, Search, Shield, ShieldAlert, Trash2, Loader2, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import AdminGuard from '@/components/AdminGuard'

interface Profile {
  id: string
  full_name: string
  email: string
  role: string
  university: string | null
  is_suspended: boolean
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const supabase = createClient()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setUsers(data as Profile[])
    setLoading(false)
  }

  const updateRole = async (userId: string, newRole: string) => {
    const { error } = await supabase
      .from('users')
      .update({ role: newRole })
      .eq('id', userId)
    
    if (!error) {
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
    }
  }

  const toggleSuspension = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('users')
      .update({ is_suspended: !currentStatus })
      .eq('id', userId)
    
    if (!error) {
      setUsers(users.map(u => u.id === userId ? { ...u, is_suspended: !currentStatus } : u))
    }
  }

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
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
              <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Utilisateurs</h1>
              <p className="text-muted-foreground">Gérez les comptes et la modération des étudiants.</p>
            </div>
            <div className="flex items-center gap-4 px-4 py-2 rounded-2xl bg-muted/40 border border-border text-muted-foreground text-sm">
              <Users className="w-4 h-4 text-blue-400" />
              <span className="font-bold text-foreground">{users.length}</span> inscrits
            </div>
          </div>

          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par nom ou email..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-muted/40 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary/90 animate-spin" />
            </div>
          ) : (
            <div className="bg-muted/30 border border-border/60 rounded-[2rem] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="p-6 text-xs font-black text-muted-foreground/50 uppercase tracking-widest">Utilisateur</th>
                    <th className="p-6 text-xs font-black text-muted-foreground/50 uppercase tracking-widest">Rôle</th>
                    <th className="p-6 text-xs font-black text-muted-foreground/50 uppercase tracking-widest">Statut</th>
                    <th className="p-6 text-xs font-black text-muted-foreground/50 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="group hover:bg-muted/30 transition-all">
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center font-bold text-foreground">
                            {user.full_name?.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-foreground">{user.full_name}</div>
                            <div className="text-xs text-muted-foreground/70">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <select 
                          value={user.role}
                          onChange={(e) => updateRole(user.id, e.target.value)}
                          className="bg-muted/40 border border-border rounded-lg px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest focus:outline-none focus:ring-1 focus:ring-primary/90 transition-all cursor-pointer"
                        >
                          <option value="student" className="bg-muted/30">Étudiant</option>
                          <option value="club_admin" className="bg-muted/30">Resp. Club</option>
                          <option value="company" className="bg-muted/30">Entreprise</option>
                          <option value="admin" className="bg-muted/30">Admin</option>
                        </select>
                      </td>
                      <td className="p-6">
                        {user.is_suspended ? (
                          <span className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 w-fit">
                            <ShieldAlert className="w-3 h-3" /> Suspendu
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 w-fit">
                            <Shield className="w-3 h-3" /> Actif
                          </span>
                        )}
                      </td>
                      <td className="p-6 text-right">
                        <button 
                          onClick={() => toggleSuspension(user.id, user.is_suspended)}
                          className={`p-2 rounded-xl transition-all ${
                            user.is_suspended 
                              ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' 
                              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                          }`}
                          title={user.is_suspended ? "Réactiver" : "Suspendre"}
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="p-20 text-center text-muted-foreground/50 italic">
                  Aucun utilisateur trouvé.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminGuard>
  )
}

