'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import NextImage from 'next/image'
import {
  GraduationCap, Edit, MessageCircle, Plus, FolderOpen,
  Github, Linkedin, Globe, MapPin, X,
  Camera, CheckCircle, Loader2, ExternalLink,
  Trash2, BookOpen, MoreVertical, CheckCircle2,
  FileText, Download, Lock, BadgeCheck, ChevronRight, ArrowRight,
  ShoppingBag,
  Globe as PublicIcon
} from 'lucide-react'
import { ROLE_LABELS } from '@/lib/constants'
import dynamic from 'next/dynamic'

const ProjectCard = dynamic(() => import('@/components/ProjectCard'), {
  ssr: false,
  loading: () => <div className="h-40 bg-white/5 animate-pulse rounded-2xl" />
})

const CalendarClient = dynamic(() => import('@/components/CalendarClient'), {
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center bg-white/5 animate-pulse rounded-2xl">Chargement du calendrier...</div>
})

interface UserDocument {
  id: string
  title: string
  category: string
  description: string | null
  file_url: string
  file_type: string | null
  file_size: number | null
  is_public: boolean
  created_at: string
}

interface Profile {
  id: string
  full_name: string
  email: string
  major: string | null
  bio: string | null
  avatar_url: string | null
  role: string
  created_at: string
  skills: string[]
  github_url: string | null
  linkedin_url: string | null
  portfolio_url: string | null
  banner_color: string
  banner_url: string | null
  location: string | null
  is_open_to_work: boolean
  is_entrepreneur: boolean
  reputation_points: number
  streak_days: number
}

interface Badge {
  id: string
  badge_type: string
  awarded_at: string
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

const BANNER_COLORS = [
  { id: 'blue', from: 'from-primary', to: 'to-indigo-700', label: 'Bleu' },
  { id: 'emerald', from: 'from-emerald-600', to: 'to-teal-700', label: 'Vert' },
  { id: 'violet', from: 'from-violet-600', to: 'to-purple-700', label: 'Violet' },
  { id: 'amber', from: 'from-amber-500', to: 'to-orange-600', label: 'Orange' },
  { id: 'rose', from: 'from-rose-600', to: 'to-pink-700', label: 'Rose' },
  { id: 'slate', from: 'from-slate-600', to: 'to-slate-800', label: 'Gris' },
]

function getBannerClasses(colorId: string) {
  const found = BANNER_COLORS.find(c => c.id === colorId)
  return found ? `${found.from} ${found.to}` : 'from-primary to-indigo-700'
}

export default function ProfileClient({ targetUserId }: { targetUserId?: string }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [skillInput, setSkillInput] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [activeTab, setActiveTab] = useState<'projects' | 'documents' | 'requests' | 'agenda' | 'clubs'>('projects')
  const [userDocs, setUserDocs] = useState<UserDocument[]>([])
  const [userClubs, setUserClubs] = useState<any[]>([])
  const [helpRequests, setHelpRequests] = useState<any[]>([])
  const [docLoading, setDocLoading] = useState(false)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(0)
  const [followLoading, setFollowLoading] = useState(false)
  const [badges, setBadges] = useState<Badge[]>([])
  
  // Document upload state
  const [showDocModal, setShowDocModal] = useState(false)
  const [docTitle, setDocTitle] = useState('')
  const [docCategory, setDocCategory] = useState('Cours')
  const [docDescription, setDocDescription] = useState('')
  const [docIsPublic, setDocIsPublic] = useState(true)
  const [docFile, setDocFile] = useState<File | null>(null)
  const [docUploading, setDocUploading] = useState(false)

  // Edit form state
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [major, setMajor] = useState('')
  const [location, setLocation] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [bannerColor, setBannerColor] = useState('blue')
  const [bannerUrl, setBannerUrl] = useState<string | null>(null)
  const [isOpenToWork, setIsOpenToWork] = useState(false)
  const [isEntrepreneur, setIsEntrepreneur] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const bannerInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUserId(user?.id || null)

      const profileId = targetUserId || user?.id
      if (!profileId) { router.push('/login'); return }

      const is_owner = profileId === user?.id

      // Fetch Profile
      const { data } = await supabase
        .from('users')
        .select('*, is_entrepreneur')
        .eq('id', profileId)
        .single()

      if (data) {
        setProfile(data)
        setFullName(data.full_name || '')
        setBio(data.bio || '')
        setMajor(data.major || '')
        setLocation(data.location || '')
        setGithubUrl(data.github_url || '')
        setLinkedinUrl(data.linkedin_url || '')
        setPortfolioUrl(data.portfolio_url || null)
        setSkills(data.skills || [])
        setBannerColor(data.banner_color || 'blue')
        setBannerUrl(data.banner_url || null)
        setIsOpenToWork(data.is_open_to_work || false)
        setIsEntrepreneur(data.is_entrepreneur || false)
      }

      // Determine if the current user is the owner of this profile
      // (Calculated in render)

      // Fetch user projects
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*, users(full_name, avatar_url, university)')
        .eq('user_id', profileId)
        .order('created_at', { ascending: false })
      
      if (projectsData) setProjects(projectsData as any)

      // Initial check for follow status
      if (user?.id && !is_owner) {
        const { data: followData } = await supabase
          .from('follows')
          .select('*')
          .eq('follower_id', user.id)
          .eq('following_id', profileId)
          .single()
        setIsFollowing(!!followData)
      }

      // Fetch followers count
      const { count: fCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', profileId)
      
      setFollowersCount(fCount || 0)

      // Fetch User's Clubs
      const { data: clubsData } = await supabase
        .from('club_members')
        .select('id, status, clubs(id, name, description, university)')
        .eq('user_id', profileId)
        .eq('status', 'active')
      
      setUserClubs(clubsData?.map(m => m.clubs) || [])

      // Fetch help requests if owner
      if (is_owner) {
        const { data: requests } = await supabase
          .from('help_requests')
          .select(`
            *,
            projects (title),
            users!help_requests_from_user_id_fkey (full_name, avatar_url, major)
          `)
          .eq('status', 'pending')
          .in('project_id', (projectsData || []).map(p => p.id))
        
        setHelpRequests(requests || [])
      }

      // Load documents
      const { data: docsData } = await supabase
        .from('user_documents')
        .select('*')
        .eq('user_id', profileId)
        .order('created_at', { ascending: false })
      
      setUserDocs(docsData || [])

      // Load badges
      const { data: badgesData } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', profileId)
        .order('awarded_at', { ascending: false })
      
      setBadges(badgesData || [])

      setLoading(false)
    }
    load()
  }, [])

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !currentUserId) return
    setAvatarUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${currentUserId}/avatar.${ext}`
    const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
      await supabase.from('users').update({ avatar_url: publicUrl }).eq('id', currentUserId)
      setProfile(prev => prev ? { ...prev, avatar_url: publicUrl } : prev)
    }
    setAvatarUploading(false)
  }

  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !skills.includes(s) && skills.length < 15) {
      setSkills([...skills, s])
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => setSkills(skills.filter(s => s !== skill))

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)
    await supabase.from('users').update({
      full_name: fullName,
      bio,
      major,
      location,
      github_url: githubUrl || null,
      linkedin_url: linkedinUrl || null,
      portfolio_url: portfolioUrl || null,
      skills,
      banner_color: bannerColor,
      banner_url: bannerUrl,
      is_open_to_work: isOpenToWork,
      is_entrepreneur: isEntrepreneur,
    }).eq('id', profile.id)

    setProfile(prev => prev ? {
      ...prev, full_name: fullName, bio, location, major, 
      github_url: githubUrl || null, linkedin_url: linkedinUrl || null,
      portfolio_url: portfolioUrl || null, skills, banner_color: bannerColor, 
      banner_url: bannerUrl, is_open_to_work: isOpenToWork, is_entrepreneur: isEntrepreneur
    } : prev)
    setEditing(false)
    setSaving(false)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  const handleDocUpload = async () => {
    if (!docTitle || !docFile || !currentUserId) return
    setDocUploading(true)
    
    try {
      const ext = docFile.name.split('.').pop()
      const fileName = `${Date.now()}-${docTitle.replace(/\s+/g, '_')}.${ext}`
      const path = `${currentUserId}/${fileName}`
      
      const { error: uploadError } = await supabase.storage
        .from('user-documents')
        .upload(path, docFile)
      
      if (uploadError) throw uploadError
      
      let { data: { publicUrl } } = supabase.storage
        .from('user-documents')
        .getPublicUrl(path)
      
      // Ensure the URL is public if it was generated incorrectly
      if (publicUrl.includes('/v1/object/user-documents/')) {
        publicUrl = publicUrl.replace('/v1/object/user-documents/', '/v1/object/public/user-documents/')
      }
        
      const newDoc = {
        user_id: currentUserId,
        title: docTitle,
        category: docCategory,
        description: docDescription,
        file_url: publicUrl,
        file_type: docFile.type,
        file_size: docFile.size,
        is_public: docIsPublic
      }
      
      const { data, error: dbError } = await supabase
        .from('user_documents')
        .insert(newDoc)
        .select()
        .single()
        
      if (dbError) throw dbError
      
      setUserDocs([data, ...userDocs])
      setShowDocModal(false)
      // Reset form
      setDocTitle('')
      setDocDescription('')
      setDocFile(null)
      alert("Document ajouté avec succès !")
    } catch (error: any) {
      alert("Erreur lors de l'upload: " + error.message)
    } finally {
      setDocUploading(false)
    }
  }

  const handleDeleteDoc = async (docId: string, fileUrl: string) => {
    if (!confirm("Supprimer ce document ?")) return
    
    try {
      // Extract path from URL
      const path = fileUrl.split('user-documents/').pop()
      if (path) {
        await supabase.storage.from('user-documents').remove([decodeURIComponent(path)])
      }
      
      await supabase.from('user_documents').delete().eq('id', docId)
      setUserDocs(userDocs.filter(d => d.id !== docId))
    } catch (err: any) {
      alert("Erreur lors de la suppression")
    }
  }

  const sanitizeFilename = (name: string) => {
    return name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove accents
      .replace(/[^a-zA-Z0-9.-]/g, '_') // replace non-alphanumeric with _
  }

  const handleFollow = async () => {
    if (!currentUserId || !profile?.id) return
    setFollowLoading(true)

    if (isFollowing) {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', currentUserId)
        .eq('following_id', profile.id)
      if (!error) {
        setIsFollowing(false)
        setFollowersCount((prev: number) => prev - 1)
      }
    } else {
      const { error } = await supabase
        .from('follows')
        .insert({
          follower_id: currentUserId,
          following_id: profile.id
        })
      if (!error) {
        setIsFollowing(true)
        setFollowersCount((prev: number) => prev + 1)
        
        // Notify the user being followed
        await supabase.from('notifications').insert({
          user_id: profile.id,
          title: 'Nouveau follower !',
          content: `Un étudiant a commencé à vous suivre.`,
          type: 'info',
          link: `/profile?id=${currentUserId}`
        })
      }
    }
    setFollowLoading(false)
  }

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profile) return

    setSaving(true)
    try {
      const sanitizedName = sanitizeFilename(file.name)
      const fileName = `${profile.id}/${Date.now()}-${sanitizedName}`
      const { data, error } = await supabase.storage
        .from('user-banners')
        .upload(fileName, file)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('user-banners')
        .getPublicUrl(fileName)

      setBannerUrl(publicUrl)
      
      // Update DB immediately
      await supabase
        .from('users')
        .update({ banner_url: publicUrl })
        .eq('id', profile.id)

    } catch (err) {
      console.error('Error uploading banner:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleRequestAction = async (requestId: string, status: 'accepted' | 'rejected') => {
    const { error } = await supabase
      .from('help_requests')
      .update({ status })
      .eq('id', requestId)
    
    if (!error) {
      setHelpRequests(prev => prev.filter(req => req.id !== requestId))
      const request = helpRequests.find(req => req.id === requestId)
      if (request) {
        await supabase.from('notifications').insert({
          user_id: request.from_user_id,
          title: `Demande d'aide ${status === 'accepted' ? 'acceptée' : 'refusée'}`,
          content: `Votre demande d'aide pour le projet "${request.projects.title}" a été ${status === 'accepted' ? 'acceptée' : 'refusée'}.`,
          type: status === 'accepted' ? 'success' : 'error',
          link: `/projects/${request.project_id}`
        })
      }
    } else {
      alert("Erreur lors de la mise à jour de la demande.")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-blue-950/30 to-background pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary/90 animate-spin" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-blue-950/30 to-background pt-24 flex items-center justify-center">
        <p className="text-white/40">Utilisateur non trouvé</p>
      </div>
    )
  }

  const isOwner = profile.id === currentUserId
  const bannerGradient = getBannerClasses(profile?.banner_color || 'blue')

  const getReputationTitle = (points: number) => {
    if (points >= 1000) return { label: 'Légende du Campus', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    if (points >= 500) return { label: 'Mentor Élite', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' }
    if (points >= 200) return { label: 'Expert', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' }
    if (points >= 50) return { label: 'Contributeur', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' }
    return { label: 'Novice', color: 'text-white/40 bg-white/5 border-white/10' }
  }

  const repTitle = getReputationTitle(profile?.reputation_points || 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-blue-950/30 to-background pt-16 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Banner */}
        <div className={`relative h-40 sm:h-52 rounded-2xl bg-gradient-to-r ${bannerGradient} mb-0 overflow-hidden mt-6 shadow-2xl group/banner`}>
          {bannerUrl && (
            <NextImage 
              src={bannerUrl} 
              alt="Banner" 
              fill 
              className="object-cover"
              priority
            />
          )}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_white_0%,_transparent_60%)]" />
          {isOwner && (
            <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover/banner:opacity-100 transition-opacity">
              <input 
                type="file" 
                ref={bannerInputRef} 
                onChange={handleBannerUpload} 
                className="hidden" 
                accept="image/*" 
              />
              <button
                onClick={() => bannerInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 backdrop-blur-md text-white/90 text-[10px] font-black uppercase tracking-widest hover:bg-black/60 transition-all border border-white/10 shadow-lg"
              >
                <Camera className="w-3.5 h-3.5" /> Changer la bannière
              </button>
              {profile?.is_entrepreneur && (
                <Link 
                  href="/marketplace/manage"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/30 backdrop-blur-sm text-white/80 text-sm font-medium hover:bg-black/50 transition-all border border-white/10"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-400" /> Ma Boutique
                </Link>
              )}
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/30 backdrop-blur-sm text-white/80 text-sm font-medium hover:bg-black/50 transition-all border border-white/10"
              >
                <Edit className="w-4 h-4" /> Modifier le profil
              </button>
            </div>
          )}
        </div>

        {/* Profile Card */}
        <div className="bg-slate-900/80 backdrop-blur-sm border border-white/[0.06] rounded-b-2xl px-6 sm:px-8 pb-8 -mt-1">
          {/* Avatar */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-12 mb-6">
            <div className="relative w-fit">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-slate-900 overflow-hidden bg-gradient-to-br from-primary/90 to-indigo-600 flex items-center justify-center shadow-xl">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-white">
                    {profile?.full_name?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                )}
              </div>
              {isOwner && (
                <>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary hover:bg-primary/90 flex items-center justify-center shadow-lg transition-all border-2 border-slate-900"
                  >
                    {avatarUploading ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Camera className="w-3.5 h-3.5 text-white" />}
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </>
              )}
            </div>

            <div className="flex gap-2 items-center">
              {profile?.is_open_to_work && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Open to work
                </div>
              )}
              {saveSuccess && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-blue-300 text-xs font-medium animate-fade-in-up">
                  <CheckCircle className="w-3.5 h-3.5" /> Profil sauvegardé
                </div>
              )}
            </div>
            </div>
          </div>

          {/* Info */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{profile?.full_name}</h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-primary/10 text-blue-300 text-xs font-medium capitalize">
                {profile?.role ? (ROLE_LABELS[profile.role] || profile.role) : ''}
              </span>
              {profile?.is_entrepreneur && (
                <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-widest">
                  <ShoppingBag className="w-3 h-3" /> Étudiant Entrepreneur
                </span>
              )}
              <span className="text-[10px] font-black uppercase tracking-widest text-white/20 bg-white/5 px-2.5 py-1 rounded-lg">
                <span className="text-blue-400">{followersCount}</span> Abonnés
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/20 bg-white/5 px-2.5 py-1 rounded-lg flex items-center gap-1.5 ring-1 ring-white/5 transition-all hover:bg-white/10">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                <span className="text-amber-400">{profile?.reputation_points || 0}</span> Points
              </span>

              {profile && profile.streak_days > 0 && (
                <span className="text-[10px] font-black uppercase tracking-widest text-white/20 bg-white/5 px-2.5 py-1 rounded-lg flex items-center gap-1.5 ring-1 ring-orange-500/20 transition-all hover:bg-orange-500/5 group/streak">
                  <span className="text-lg group-hover/streak:animate-bounce transition-all">🔥</span>
                  <span className="text-orange-400">{profile.streak_days}</span> Jours de série
                </span>
              )}

              <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border ${repTitle.color}`}>
                {repTitle.label}
              </span>
            </div>
            {profile?.major && (
              <p className="text-sm text-white/40 flex items-center gap-1.5 mb-1">
                <GraduationCap className="w-4 h-4" /> {profile.major}
              </p>
            )}
            {profile?.location && (
              <p className="text-sm text-white/30 flex items-center gap-1.5 mb-1">
                <MapPin className="w-4 h-4" /> {profile.location}
              </p>
            )}
            {profile?.bio && (
              <p className="text-sm text-white/50 leading-relaxed mt-3 max-w-2xl">{profile.bio}</p>
            )}
          </div>

          {/* Skills */}
          {(profile?.skills?.length ?? 0) > 0 && (
            <div className="mb-5">
              <p className="text-xs text-white/30 uppercase tracking-wider mb-3 font-black">Compétences</p>
              <div className="flex flex-wrap gap-2">
                {profile!.skills.map(skill => (
                  <span key={skill} className="px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/15 text-blue-300 text-xs font-bold">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Badges Section */}
          {(badges.length > 0 || isOwner) && (
            <div className="mb-8">
              <p className="text-xs text-white/30 uppercase tracking-wider mb-3 font-black">Médailles & Badges</p>
              <div className="flex flex-wrap gap-3">
                {badges.length > 0 ? badges.map(badge => (
                  <div key={badge.id} className="group relative flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 hover:border-amber-500/40 transition-all shadow-lg shadow-amber-500/5">
                    <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-[10px] font-black text-slate-900 shadow-lg shadow-amber-500/40">
                      ★
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-200/80">{badge.badge_type}</span>
                  </div>
                )) : isOwner && (
                  <p className="text-xs text-white/20 italic">Réalisez des projets et aidez la communauté pour gagner vos premiers badges !</p>
                )}
              </div>
            </div>
          )}

          {/* Social Links */}
          <div className="flex flex-wrap gap-3 mb-6">
            {profile?.github_url && (
              <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors">
                <Github className="w-4 h-4" /> GitHub <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {profile?.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors">
                <Linkedin className="w-4 h-4" /> LinkedIn <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {profile?.portfolio_url && (
              <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors">
                <Globe className="w-4 h-4" /> Portfolio <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Action Button */}
          {!isOwner && (
            <div className="flex flex-wrap gap-3 mb-6">
              <Link href={`/messages?user=${profile?.id}`} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                <MessageCircle className="w-4 h-4" /> Envoyer un message
              </Link>
              
              <button 
                onClick={handleFollow}
                disabled={followLoading}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all border shadow-lg ${
                  isFollowing 
                  ? 'bg-white/5 border-white/10 text-white/60 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400' 
                  : 'bg-emerald-600 border-emerald-500/20 text-white hover:bg-emerald-500 shadow-emerald-600/20'
                }`}
              >
                {followLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isFollowing ? (
                  <>Ne plus suivre</>
                ) : (
                  <><Plus className="w-4 h-4" /> Suivre le parcours</>
                )}
              </button>
            </div>
          )}

          </div>

        {/* Tab Switcher */}
        <div className="flex gap-4 mt-8 mb-6 border-b border-white/5 pb-1">
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-2 text-sm font-semibold transition-all relative ${
              activeTab === 'projects' ? 'text-blue-400' : 'text-white/40 hover:text-white/60'
            }`}
          >
            Projets ({projects.length})
            {activeTab === 'projects' && (
              <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary/90 rounded-full" />
            )}
          </button>

          {isOwner && helpRequests.length > 0 && (
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-6 py-2 text-sm font-semibold transition-all relative ${
                activeTab === 'requests' ? 'text-blue-400' : 'text-white/40 hover:text-white/60'
              }`}
            >
              Entraide ({helpRequests.length})
              {activeTab === 'requests' && (
                <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary/90 rounded-full" />
              )}
            </button>
          )}

          {profile?.role !== 'admin' && (
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-6 py-2 text-sm font-semibold transition-all relative ${
                activeTab === 'documents' ? 'text-blue-400' : 'text-white/40 hover:text-white/60'
              }`}
            >
              Bibliothèque ({userDocs.length})
              {activeTab === 'documents' && (
                <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary/90 rounded-full" />
              )}
            </button>
          )}
          <button
            onClick={() => setActiveTab('agenda')}
            className={`px-6 py-2 text-sm font-semibold transition-all relative ${
              activeTab === 'agenda' ? 'text-blue-400' : 'text-white/40 hover:text-white/60'
            }`}
          >
            Mon Agenda
            {activeTab === 'agenda' && (
              <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary/90 rounded-full" />
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('clubs')}
            className={`px-6 py-2 text-sm font-semibold transition-all relative ${
              activeTab === 'clubs' ? 'text-blue-400' : 'text-white/40 hover:text-white/60'
            }`}
          >
            Clubs ({userClubs.length})
            {activeTab === 'clubs' && (
              <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary/90 rounded-full" />
            )}
          </button>
        </div>
        {/* Tab Content */}
        {activeTab === 'projects' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {isOwner ? 'Mes projets' : `Projets de ${profile?.full_name?.split(' ')[0]}`}
              </h2>
              {isOwner && (
                <Link href="/projects/new" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white text-sm font-medium hover:from-primary/90 hover:to-indigo-500 shadow-lg shadow-primary/20 transition-all">
                  <Plus className="w-4 h-4" /> Nouveau projet
                </Link>
              )}
            </div>

            {projects.length === 0 ? (
              <div className="text-center py-16 bg-white/[0.02] border border-white/[0.05] rounded-2xl">
                <FolderOpen className="w-12 h-12 text-white/10 mx-auto mb-3" />
                <p className="text-white/40 mb-4">Tu n&apos;as pas encore publié de projet</p>
                <Link href="/projects/new" className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
                  <ArrowRight className="w-4 h-4 ml-2" /> Publier mon premier projet
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} showAuthor={false} />
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'documents' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {isOwner ? 'Ma bibliothèque' : `Documents de ${profile?.full_name?.split(' ')[0]}`}
              </h2>
              {isOwner && (
                <button 
                  onClick={() => setShowDocModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-sm font-medium hover:from-emerald-500 hover:to-teal-600 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Plus className="w-4 h-4" /> Partager un document
                </button>
              )}
            </div>

            {userDocs.length === 0 ? (
              <div className="text-center py-16 bg-white/[0.02] border border-white/[0.05] rounded-2xl">
                <FileText className="w-12 h-12 text-white/10 mx-auto mb-3" />
                <p className="text-white/40 mb-4">Partage tes examens et cours pour aider la communauté</p>
                <button onClick={() => setShowDocModal(true)} className="text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors">
                  <ArrowRight className="w-4 h-4 ml-2" /> Ajouter mon premier document
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {userDocs.map((doc) => (
                  <div key={doc.id} className="bg-slate-900/50 border border-white/5 rounded-2xl p-4 hover:border-white/10 transition-all group relative">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-blue-400 flex-shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-white truncate mb-1">{doc.title}</h3>
                        <p className="text-[10px] text-white/30 uppercase tracking-widest font-black mb-3">{doc.category}</p>
                        <div className="flex items-center gap-4">
                          <a href={doc.file_url} target="_blank" className="text-[10px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-widest">Voir</a>
                          {isOwner && <button onClick={() => handleDeleteDoc(doc.id, doc.file_url)} className="text-[10px] font-black text-red-500/60 hover:text-red-400 uppercase tracking-widest ml-auto">Supprimer</button>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'clubs' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {isOwner ? 'Mes Clubs' : `Clubs de ${profile?.full_name?.split(' ')[0]}`}
              </h2>
              {!isOwner && (
                <Link href="/clubs" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                  Voir tous les clubs <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            {userClubs.length === 0 ? (
              <div className="text-center py-16 bg-white/[0.02] border border-white/[0.05] rounded-2xl">
                <Users className="w-12 h-12 text-white/10 mx-auto mb-3" />
                <p className="text-white/40 mb-4">{isOwner ? "Vous n'avez rejoint aucun club" : `${profile?.full_name?.split(' ')[0]} n'est membre d'aucun club`}</p>
                {isOwner && (
                  <Link href="/clubs" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors">
                    <ArrowRight className="w-4 h-4 ml-2" /> Découvrir les clubs
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {userClubs.map((club) => (
                  <Link 
                    key={club.id} 
                    href={`/clubs/${club.id}`}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-indigo-500/30 transition-all group flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/10 group-hover:scale-110 transition-transform">
                      {club.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{club.name}</h3>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest font-black">{club.university}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'requests' ? (
          <div className="space-y-4">
            {helpRequests.map((req) => (
              <div key={req.id} className="p-5 rounded-[2rem] bg-slate-900/50 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-white/10 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg overflow-hidden flex-shrink-0">
                    {req.users.avatar_url ? <img src={req.users.avatar_url} className="w-full h-full object-cover" /> : req.users.full_name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-white leading-tight">{req.users.full_name} <span className="text-white/20 font-medium">veut vous aider sur</span> {req.projects.title}</h4>
                    <p className="text-sm text-white/40 mt-1 line-clamp-1 italic">&quot;{req.message}&quot;</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleRequestAction(req.id, 'rejected')}
                    className="px-5 py-2 rounded-xl bg-white/5 text-white/40 text-xs font-bold uppercase tracking-widest hover:bg-red-500/10 hover:text-red-400 transition-all"
                  >
                    Décliner
                  </button>
                  <button 
                    onClick={async () => {
                      await handleRequestAction(req.id, 'accepted');
                      // Reward reputation for accepting help
                      await supabase.rpc('increment_reputation', { user_id: profile?.id, amount: 20 });
                    }}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                  >
                    Accepter l&apos;aide (+20 pts)
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-900/40 rounded-[2.5rem] border border-white/5 p-8">
            <CalendarClient />
          </div>
        )}

        {/* Document Upload Modal */}
        {showDocModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                <h2 className="text-lg font-bold text-white">Partager un document</h2>
                <button onClick={() => setShowDocModal(false)} className="p-2 text-white/40 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 block">Titre</label>
                  <input 
                    value={docTitle}
                    onChange={e => setDocTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Ex: Examen de Mathématiques 2023..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 block">Catégorie</label>
                    <select 
                      value={docCategory}
                      onChange={e => setDocCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
                    >
                      <option value="Cours" className="bg-slate-900">Cours</option>
                      <option value="Examen" className="bg-slate-900">Examen</option>
                      <option value="TD" className="bg-slate-900">TD</option>
                      <option value="Résumé" className="bg-slate-900">Résumé</option>
                      <option value="Autre" className="bg-slate-900">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 block">Visibilité</label>
                    <button 
                      onClick={() => setDocIsPublic(!docIsPublic)}
                      className={`w-full py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                        docIsPublic 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-white/5 border-white/10 text-white/40'
                      }`}
                    >
                      {docIsPublic ? <><PublicIcon className="w-4 h-4" /> Public</> : <><Lock className="w-4 h-4" /> Privé</>}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 block">Description</label>
                  <textarea 
                    value={docDescription}
                    onChange={e => setDocDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    placeholder="Quelques mots sur le document..."
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 block">Fichier (PDF, image...)</label>
                  <div 
                    onClick={() => document.getElementById('file-upload')?.click()}
                    className="w-full py-8 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/[0.02] transition-all group"
                  >
                    <BookOpen className="w-8 h-8 text-white/20 group-hover:text-blue-400 transition-colors" />
                    <span className="text-xs text-white/40">{docFile ? docFile.name : "Clique pour choisir un fichier"}</span>
                  </div>
                  <input 
                    id="file-upload"
                    type="file" 
                    className="hidden" 
                    onChange={e => setDocFile(e.target.files?.[0] || null)}
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  <button 
                    onClick={handleDocUpload}
                    disabled={docUploading || !docTitle || !docFile}
                    className="flex-1 py-4 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-bold text-sm hover:from-primary/90 hover:to-indigo-500 shadow-xl shadow-primary/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {docUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Envoi...</> : 'Publier le document'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/5">
                <h2 className="text-lg font-semibold text-white">Modifier mon profil</h2>
                <button onClick={() => setEditing(false)} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">

                {/* Nom & Filière */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">Nom complet</label>
                    <input value={fullName} onChange={e => setFullName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="Ton nom..." />
                  </div>
                  {profile?.role === 'student' && (
                    <div>
                      <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">Filière / Spécialisation</label>
                      <input value={major} onChange={e => setMajor(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="Ex: Informatique, Droit..." />
                    </div>
                  )}
                </div>

                {/* Localisation */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">Ville / Pays</label>
                  <input value={location} onChange={e => setLocation(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Ex: Dakar, Sénégal" />
                </div>

                {/* Bio */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">Bio</label>
                  <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    placeholder="Parle de toi en quelques mots..." />
                </div>

                {/* Section Spécifique Étudiant */}
                {profile?.role === 'student' && (
                  <>
                    {/* Compétences */}
                    <div>
                      <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">Compétences ({skills.length}/15)</label>
                      <div className="flex gap-2 mb-2">
                        <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Ex: React, Python, Design..." />
                        <button onClick={addSkill} className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-all">
                          Ajouter
                        </button>
                      </div>
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {skills.map(skill => (
                            <span key={skill} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/15 text-blue-300 text-xs">
                              {skill}
                              <button onClick={() => removeSkill(skill)} className="text-blue-300/50 hover:text-blue-200">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Liens sociaux */}
                    <div className="space-y-3">
                      <label className="text-xs text-white/40 uppercase tracking-wider block">Liens & Réseaux</label>
                      <div className="flex items-center gap-3">
                        <Github className="w-4 h-4 text-white/30 flex-shrink-0" />
                        <input value={githubUrl} onChange={e => setGithubUrl(e.target.value)}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="https://github.com/..." />
                      </div>
                      <div className="flex items-center gap-3">
                        <Linkedin className="w-4 h-4 text-white/30 flex-shrink-0" />
                        <input value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="https://linkedin.com/in/..." />
                      </div>
                      <div className="flex items-center gap-3">
                        <Globe className="w-4 h-4 text-white/30 flex-shrink-0" />
                        <input value={portfolioUrl} onChange={e => setPortfolioUrl(e.target.value)}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="https://mon-portfolio.com" />
                      </div>
                    </div>

                    {/* Open to work */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div
                        onClick={() => setIsOpenToWork(!isOpenToWork)}
                        className={`w-11 h-6 rounded-full transition-all cursor-pointer ${isOpenToWork ? 'bg-emerald-500' : 'bg-white/10'}`}
                      >
                        <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform mt-0.5 ${isOpenToWork ? 'translate-x-5.5 ml-0.5' : 'ml-0.5'}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">Open to work</p>
                        <p className="text-xs text-white/30">Affiche un badge visible sur ton profil</p>
                      </div>
                    </div>

                    {/* Is Entrepreneur */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div
                        onClick={() => setIsEntrepreneur(!isEntrepreneur)}
                        className={`w-11 h-6 rounded-full transition-all cursor-pointer ${isEntrepreneur ? 'bg-amber-500' : 'bg-white/10'}`}
                      >
                        <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform mt-0.5 ${isEntrepreneur ? 'translate-x-5.5 ml-0.5' : 'ml-0.5'}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">Étudiant Entrepreneur</p>
                        <p className="text-xs text-white/30">Affiche un badge visible sur ton profil et accède à la gestion de ta boutique</p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="px-6 pb-6 flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold text-sm hover:from-primary/90 hover:to-indigo-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Enregistrement...</> : 'Enregistrer le profil'}
                </button>
                <button onClick={() => setEditing(false)} className="px-5 py-3 rounded-xl bg-white/5 text-white/50 text-sm hover:text-white hover:bg-white/10 transition-all">
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
  )
}

