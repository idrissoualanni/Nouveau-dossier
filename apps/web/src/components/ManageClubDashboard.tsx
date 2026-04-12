'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import {
  Users, CheckCircle2, XCircle, Loader2, ShieldCheck,
  UserMinus, ArrowLeft, Bell, Settings, Edit3, Save,
  X, Megaphone, BarChart2, AlertCircle
} from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Member {
  id: string
  status: 'pending' | 'active'
  role: 'member' | 'moderator'
  user_id: string
  users: {
    full_name: string
    avatar_url: string | null
    university: string | null
    email: string
  }
}

interface Club {
  id: string
  name: string
  university: string | null
  description: string | null
  avatar_url: string | null
  status: string
  created_by: string
}

export default function ManageClubDashboard() {
  const { id: clubId } = useParams()
  const router = useRouter()
  const [club, setClub] = useState<Club | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)

  // Edit club info
  const [editMode, setEditMode] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [saving, setSaving] = useState(false)

  // Post announcement
  const [showAnnounce, setShowAnnounce] = useState(false)
  const [announceTitle, setAnnounceTitle] = useState('')
  const [announceContent, setAnnounceContent] = useState('')
  const [posting, setPosting] = useState(false)

  // Logo upload
  const [logoUploading, setLogoUploading] = useState(false)

  // Active tab
  const [tab, setTab] = useState<'members' | 'announcements'>('members')

  const supabase = createClient()

  useEffect(() => {
    fetchClubAndMembers()
  }, [clubId])

  const fetchClubAndMembers = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: clubData } = await supabase
      .from('clubs').select('*').eq('id', clubId).single()

    if (!clubData || clubData.created_by !== user.id) {
      toast.error("Accès non autorisé")
      router.push(`/clubs/${clubId}`)
      return
    }
    setClub(clubData)
    setEditName(clubData.name)
    setEditDesc(clubData.description ?? '')

    const { data: membersData } = await supabase
      .from('club_members')
      .select('*, users!club_members_user_id_fkey(full_name, avatar_url, university, email)')
      .eq('club_id', clubId)

    setMembers(membersData as any || [])
    setLoading(false)
  }

  const handleUpdateStatus = async (memberId: string, newStatus: string, userId: string) => {
    setProcessing(memberId)
    if (newStatus === 'rejected') {
      const { error } = await supabase.from('club_members').delete().eq('id', memberId)
      if (!error) {
        setMembers(prev => prev.filter(m => m.id !== memberId))
        toast.info("Demande refusée")
      }
    } else {
      const { error } = await supabase.from('club_members').update({ status: newStatus }).eq('id', memberId)
      if (!error) {
        setMembers(prev => prev.map(m => m.id === memberId ? { ...m, status: newStatus as any } : m))
        toast.success("Membre approuvé !")
        await supabase.from('notifications').insert({
          user_id: userId,
          title: `Bienvenue dans ${club?.name} !`,
          content: `Votre demande d'adhésion a été acceptée.`,
          type: 'success',
          link: `/clubs/${clubId}`
        })
      }
    }
    setProcessing(null)
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Retirer ce membre du club ?")) return
    const { error } = await supabase.from('club_members').delete().eq('id', memberId)
    if (!error) {
      setMembers(prev => prev.filter(m => m.id !== memberId))
      toast.info("Membre retiré")
    }
  }

  const handleSaveInfo = async () => {
    if (!editName.trim()) return
    setSaving(true)
    const { error } = await supabase.from('clubs')
      .update({ name: editName.trim(), description: editDesc.trim() })
      .eq('id', clubId)
    if (!error) {
      setClub(prev => prev ? { ...prev, name: editName.trim(), description: editDesc.trim() } : prev)
      toast.success("Informations mises à jour")
      setEditMode(false)
    } else {
      toast.error("Erreur lors de la sauvegarde")
    }
    setSaving(false)
  }

  const handleLogoUpload = async (file: File) => {
    setLogoUploading(true)
    try {
      const res = await fetch('/api/upload', { method: 'POST' })
      if (!res.ok) throw new Error('Upload auth failed')
      const { signature, timestamp, cloudName, apiKey } = await res.json()

      const formData = new FormData()
      formData.append('file', file)
      formData.append('api_key', apiKey)
      formData.append('timestamp', timestamp)
      formData.append('signature', signature)
      formData.append('folder', 'club-logos')

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      })
      const uploadData = await uploadRes.json()
      if (!uploadData.secure_url) throw new Error('Upload failed')

      const { error } = await supabase.from('clubs').update({ avatar_url: uploadData.secure_url }).eq('id', clubId)
      if (error) throw error
      setClub(prev => prev ? { ...prev, avatar_url: uploadData.secure_url } : prev)
      toast.success("Logo mis à jour !")
    } catch {
      toast.error("Erreur lors de l'upload du logo")
    }
    setLogoUploading(false)
  }

  const handleMemberRole = async (memberId: string, newRole: 'member' | 'moderator') => {
    const { error } = await supabase.from('club_members').update({ role: newRole }).eq('id', memberId)
    if (!error) {
      setMembers(prev => prev.map(m => m.id === memberId ? { ...m, role: newRole } : m))
      toast.success(newRole === 'moderator' ? "Promu modérateur" : "Rôle remis à membre")
    }
  }

  const handlePostAnnouncement = async () => {
    if (!announceTitle.trim() || !announceContent.trim()) {
      toast.error("Titre et contenu requis")
      return
    }
    setPosting(true)
    const { data: { user } } = await supabase.auth.getUser()

    // Insert post
    const { error } = await supabase.from('club_posts').insert({
      club_id: clubId,
      title: announceTitle.trim(),
      body: announceContent.trim(),
      type: 'news',
    })

    if (!error) {
      // Notify all active members
      const activeMembers = members.filter(m => m.status === 'active')
      if (activeMembers.length > 0) {
        await supabase.from('notifications').insert(
          activeMembers.map(m => ({
            user_id: m.user_id,
            title: `${club?.name} — ${announceTitle.trim()}`,
            content: announceContent.trim().slice(0, 120),
            type: 'info',
            link: `/clubs/${clubId}`
          }))
        )
      }
      toast.success(`Annonce publiée (${activeMembers.length} membres notifiés)`)
      setAnnounceTitle('')
      setAnnounceContent('')
      setShowAnnounce(false)
    } else {
      toast.error("Erreur lors de la publication")
    }
    setPosting(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
    </div>
  )

  const pendingMembers = members.filter(m => m.status === 'pending')
  const activeMembers = members.filter(m => m.status === 'active')

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Back link */}
      <Link
        href={`/clubs/${clubId}`}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Retour au club
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <label className="relative w-14 h-14 rounded-xl bg-blue-600/20 flex items-center justify-center flex-shrink-0 overflow-hidden cursor-pointer group" title="Changer le logo">
            {club?.avatar_url
              ? <img src={club.avatar_url} alt={club.name} className="w-full h-full object-cover" />
              : <span className="text-blue-400 font-black text-xl">{club?.name?.[0]}</span>
            }
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              {logoUploading ? <Loader2 className="w-5 h-5 text-foreground animate-spin" /> : <Edit3 className="w-4 h-4 text-foreground" />}
            </div>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleLogoUpload(f) }}
            />
          </label>
          <div>
            <h1 className="text-xl font-black text-foreground">{club?.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={cn(
                'text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border',
                club?.status === 'active'
                  ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                  : club?.status === 'pending'
                  ? 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                  : 'text-red-400 bg-red-400/10 border-red-400/20'
              )}>
                {club?.status === 'active' ? 'Actif' : club?.status === 'pending' ? 'En attente' : 'Suspendu'}
              </span>
              <span className="text-muted-foreground/60 text-xs">Espace Responsable</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowAnnounce(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-sm font-semibold transition-colors self-start"
        >
          <Megaphone className="w-4 h-4" />
          Publier une annonce
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: 'Membres actifs',  value: activeMembers.length,  color: 'text-foreground' },
          { label: 'En attente',      value: pendingMembers.length, color: pendingMembers.length > 0 ? 'text-amber-400' : 'text-foreground' },
          { label: 'Total',           value: members.length,         color: 'text-blue-400' },
        ].map(s => (
          <div key={s.label} className="p-4 rounded-xl bg-muted/30 border border-border text-center">
            <p className={cn('text-2xl font-black', s.color)}>{s.value}</p>
            <p className="text-[11px] text-muted-foreground/70 mt-0.5 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-muted/30 border border-border mb-6 w-fit">
        {(['members', 'announcements'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all',
              tab === t ? 'bg-blue-600 text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {t === 'members' ? `Membres ${members.length > 0 ? `(${members.length})` : ''}` : 'Annonces'}
          </button>
        ))}
      </div>

      {tab === 'members' && (
        <div className="space-y-6">

          {/* Pending */}
          {pendingMembers.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5" />
                Demandes en attente ({pendingMembers.length})
              </h2>
              <div className="space-y-2">
                {pendingMembers.map(member => (
                  <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                    <div className="w-9 h-9 rounded-lg bg-muted/60 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {member.users.avatar_url
                        ? <img src={member.users.avatar_url} alt="" className="w-full h-full object-cover" />
                        : <span className="text-muted-foreground text-xs font-bold">{member.users.full_name?.[0]}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">{member.users.full_name}</p>
                      <p className="text-foreground/35 text-xs truncate">{member.users.university}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleUpdateStatus(member.id, 'active', member.user_id)}
                        disabled={!!processing}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-foreground border border-emerald-500/20 text-xs font-semibold transition-all disabled:opacity-50"
                      >
                        {processing === member.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        Approuver
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(member.id, 'rejected', member.user_id)}
                        disabled={!!processing}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-foreground border border-red-500/20 transition-all disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Active members */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70 mb-3">
              Membres actifs ({activeMembers.length})
            </h2>
            {activeMembers.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-border rounded-xl">
                <Users className="w-6 h-6 text-muted-foreground/50 mx-auto mb-2" />
                <p className="text-muted-foreground/70 text-sm">Aucun membre actif pour l'instant.</p>
              </div>
            ) : (
              <div className="rounded-xl border border-border overflow-hidden">
                {activeMembers.map((member, i) => (
                  <div key={member.id} className={cn(
                    'flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors',
                    i > 0 && 'border-t border-border'
                  )}>
                    <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {member.users.avatar_url
                        ? <img src={member.users.avatar_url} alt="" className="w-full h-full object-cover" />
                        : <span className="text-muted-foreground text-xs font-bold">{member.users.full_name?.[0]}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{member.users.full_name}</p>
                      <p className="text-xs text-muted-foreground/70 truncate">{member.users.university}</p>
                    </div>
                    <select
                      value={member.role ?? 'member'}
                      onChange={e => handleMemberRole(member.id, e.target.value as 'member' | 'moderator')}
                      className="text-[10px] font-bold uppercase tracking-wider bg-muted/40 border border-border text-muted-foreground rounded-md px-2 py-0.5 focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="member">Membre</option>
                      <option value="moderator">Modérateur</option>
                    </select>
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="p-1.5 text-muted-foreground/50 hover:text-red-400 transition-colors ml-2"
                      title="Retirer"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'announcements' && (
        <div>
          {/* Edit club info */}
          <div className="p-4 rounded-xl bg-muted/30 border border-border mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Informations du club</h3>
              {editMode ? (
                <div className="flex gap-2">
                  <button onClick={() => setEditMode(false)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleSaveInfo}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Sauvegarder
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 text-xs font-semibold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Modifier
                </button>
              )}
            </div>
            {editMode ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Nom du club</label>
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                  <textarea
                    value={editDesc}
                    onChange={e => setEditDesc(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-border text-foreground text-sm resize-none focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            ) : (
              <div>
                <p className="text-muted-foreground text-sm">{club?.description || <span className="text-muted-foreground/60 italic">Aucune description</span>}</p>
              </div>
            )}
          </div>

          {/* Post announcement form */}
          <div className="p-4 rounded-xl bg-muted/30 border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-400" />
              Publier une annonce
            </h3>
            <div className="space-y-3">
              <input
                value={announceTitle}
                onChange={e => setAnnounceTitle(e.target.value)}
                placeholder="Titre de l'annonce..."
                className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-border text-foreground text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-blue-500 transition-colors"
              />
              <textarea
                value={announceContent}
                onChange={e => setAnnounceContent(e.target.value)}
                placeholder="Contenu de l'annonce..."
                rows={4}
                className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-border text-foreground text-sm placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button
                onClick={handlePostAnnouncement}
                disabled={posting || !announceTitle.trim() || !announceContent.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Megaphone className="w-4 h-4" />}
                {posting ? 'Publication...' : `Publier et notifier (${activeMembers.length} membres)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Announce modal overlay */}
      {showAnnounce && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-blue-400" />
                Nouvelle annonce
              </h3>
              <button onClick={() => setShowAnnounce(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                value={announceTitle}
                onChange={e => setAnnounceTitle(e.target.value)}
                placeholder="Titre..."
                className="w-full px-3 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-blue-500 transition-colors"
              />
              <textarea
                value={announceContent}
                onChange={e => setAnnounceContent(e.target.value)}
                placeholder="Message pour vos membres..."
                rows={4}
                className="w-full px-3 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button
                onClick={handlePostAnnouncement}
                disabled={posting || !announceTitle.trim() || !announceContent.trim()}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-foreground font-semibold transition-colors disabled:opacity-40"
              >
                {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Megaphone className="w-4 h-4" />}
                {posting ? 'Publication...' : `Publier (${activeMembers.length} membres)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
