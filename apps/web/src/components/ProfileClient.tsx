'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import ProjectCard from '@/components/ProjectCard'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { GraduationCap, Edit, MessageCircle, Plus, FolderOpen } from 'lucide-react'

interface Profile {
  id: string
  full_name: string
  email: string
  university: string | null
  bio: string | null
  avatar_url: string | null
  role: string
  created_at: string
}

interface Project {
  id: string
  title: string
  description: string
  skills: string[]
  media_urls: string[]
  likes_count: number
  created_at: string
  user_id: string
}

export default function ProfileClient() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [university, setUniversity] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setCurrentUserId(user.id)

      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileData) {
        setProfile(profileData)
        setFullName(profileData.full_name)
        setBio(profileData.bio || '')
        setUniversity(profileData.university || '')
      }

      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setProjects(projectsData || [])
      setLoading(false)
    }
    loadProfile()
  }, [])

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)
    await supabase.from('users').update({
      full_name: fullName,
      bio,
      university,
    }).eq('id', profile.id)

    setProfile({ ...profile, full_name: fullName, bio, university })
    setEditing(false)
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950/30 to-slate-950 pt-24 pb-12 px-4 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950/30 to-slate-950 pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* Profile Header Card */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 mb-8">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-blue-500/20 flex-shrink-0">
              {profile?.full_name?.charAt(0)?.toUpperCase() || '?'}
            </div>

            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="space-y-3">
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-lg font-semibold"
                    placeholder="Votre nom..."
                  />
                  <input
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm"
                    placeholder="Votre université..."
                  />
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm resize-none"
                    placeholder="Parlez de vous en quelques mots..."
                  />
                  <div className="flex gap-2">
                    <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-all disabled:opacity-50">
                      {saving ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                    <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl bg-white/5 text-white/50 text-sm hover:text-white transition-all">
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-2xl font-bold text-white">{profile?.full_name}</h1>
                    <span className="px-2.5 py-0.5 rounded-lg bg-blue-500/10 text-blue-300 text-xs font-medium capitalize">{profile?.role}</span>
                  </div>
                  {profile?.university && (
                    <p className="text-sm text-white/40 mb-2 flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" /> {profile.university}
                    </p>
                  )}
                  {profile?.bio && (
                    <p className="text-sm text-white/50 leading-relaxed mb-3">{profile.bio}</p>
                  )}
                  <div className="flex gap-2">
                    {profile?.id === currentUserId ? (
                      <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-sm hover:text-white hover:bg-white/10 transition-all">
                        <Edit className="w-4 h-4" /> Modifier le profil
                      </button>
                    ) : (
                      <Link href={`/messages?user=${profile?.id}`} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-all">
                        <MessageCircle className="w-4 h-4" /> Envoyer un message
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-6 pt-6 border-t border-white/5">
            <div className="text-center">
              <p className="text-xl font-bold text-white">{projects.length}</p>
              <p className="text-xs text-white/30">Projets</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-white">
                {projects.reduce((sum, p) => sum + (p.likes_count || 0), 0)}
              </p>
              <p className="text-xs text-white/30">Likes</p>
            </div>
          </div>
        </div>

        {/* Projects */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Mes projets</h2>
          <a
            href="/projects/new"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-600/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Nouveau projet
          </a>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] border border-white/[0.05] rounded-2xl">
            <FolderOpen className="w-12 h-12 text-white/10 mx-auto mb-3" />
            <p className="text-white/40 mb-4">Tu n&apos;as pas encore publié de projet</p>
            <a href="/projects/new" className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
              Publier mon premier projet →
            </a>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} showAuthor={false} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
