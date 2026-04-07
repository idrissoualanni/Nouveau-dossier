'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { User, Shield, ShieldAlert, Trash2, Search, Loader2, Mail, Calendar, UserCheck } from 'lucide-react'

interface UserProfile {
  id: string
  full_name: string
  email: string
  role: string
  created_at: string
  university: string | null
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching users:', error)
    else setUsers(data || [])
    setLoading(false)
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdating(userId)
    const { error } = await supabase
      .from('users')
      .update({ role: newRole })
      .eq('id', userId)
    
    if (error) {
      alert('Erreur lors du changement de rôle.')
    } else {
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
    }
    setUpdating(null)
  }

  const filteredUsers = users.filter(u => 
    u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-white mb-2">Gestion des Utilisateurs</h1>
          <p className="text-muted-foreground text-sm">Modérez les comptes et gérez les permissions du campus.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un membre..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-muted/30 border border-white/10 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm font-medium"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
        </div>
      ) : (
        <div className="bg-white/[0.02] border border-border rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Utilisateur</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Rôle</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Inscrit le</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-bold border border-white/5">
                          {user.full_name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">{user.full_name}</div>
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                        user.role === 'admin' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                        user.role === 'company' ? 'bg-blue-500/10 border-indigo-500/20 text-blue-400' :
                        'bg-primary/10 border-primary/20 text-blue-400'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {new Date(user.created_at).toLocaleDateString('fr-FR')}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {updating === user.id ? (
                          <Loader2 className="w-4 h-4 text-primary/90 animate-spin" />
                        ) : (
                          <>
                            <select 
                              value={user.role}
                              onChange={(e) => handleRoleChange(user.id, e.target.value)}
                              className="bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-white px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary/90 appearance-none cursor-pointer"
                            >
                              <option value="student" className="bg-muted/30">Élève</option>
                              <option value="company" className="bg-muted/30">Entreprise</option>
                              <option value="club_admin" className="bg-muted/30">Club Admin</option>
                              <option value="admin" className="bg-muted/30">Admin</option>
                            </select>
                            <button className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredUsers.length === 0 && (
            <div className="text-center py-20 text-muted-foreground/50 font-black uppercase tracking-widest text-xs">
              Aucun utilisateur trouvé
            </div>
          )}
        </div>
      )}
    </div>
  )
}

