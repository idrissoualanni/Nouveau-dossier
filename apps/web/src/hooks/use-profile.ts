'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { usePostHog } from 'posthog-js/react'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { checkBadges, BADGE_DEFINITIONS } from '@/lib/gamification'

export interface Profile {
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
  university: string | null
  verified: boolean
}

export interface Project {
  id: string
  title: string
  description: string
  skills: string[]
  media_urls: string[]
  likes_count: number
  created_at: string
  user_id: string
}

export interface UserDocument {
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

export interface Badge {
  id: string
  badge_type: string
  awarded_at: string
}

export function useProfile(targetUserId?: string) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [userDocs, setUserDocs] = useState<UserDocument[]>([])
  const [userClubs, setUserClubs] = useState<any[]>([])
  const [helpRequests, setHelpRequests] = useState<any[]>([])
  const [badges, setBadges] = useState<Badge[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(0)
  const [followLoading, setFollowLoading] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [docUploading, setDocUploading] = useState(false)

  const supabase = createClient()
  const router = useRouter()
  const posthog = usePostHog()

  const fetchProfileData = useCallback(async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const myId = user?.id || null
      setCurrentUserId(myId)

      const profileId = targetUserId || myId
      if (!profileId) {
        setLoading(false)
        return
      }

      const isOwner = profileId === myId

      // Fetch Profile
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', profileId)
        .single()

      if (profileError) throw profileError
      setProfile(profileData as Profile)

      // Fetch Projects
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*, users(full_name, avatar_url, university)')
        .eq('user_id', profileId)
        .order('created_at', { ascending: false })
      
      setProjects((projectsData || []) as any)

      // Documents
      let docsQuery = supabase
        .from('user_documents')
        .select('*')
        .eq('user_id', profileId)

      if (!isOwner) {
        docsQuery = docsQuery.eq('is_public', true)
      }

      const { data: docsData } = await docsQuery.order('created_at', { ascending: false })
      setUserDocs(docsData || [])

      // Badges
      const { data: badgesData } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', profileId)
        .order('awarded_at', { ascending: false })
      setBadges(badgesData || [])

      // Clubs
      const { data: clubsData } = await supabase
        .from('club_members')
        .select('id, status, clubs(id, name, description, university)')
        .eq('user_id', profileId)
        .eq('status', 'active')
      setUserClubs(clubsData?.map(m => m.clubs) || [])

      // Help Requests
      if (isOwner) {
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

      // Follow status
      if (myId && !isOwner) {
        const { data: followData } = await supabase
          .from('follows')
          .select('*')
          .eq('follower_id', myId)
          .eq('following_id', profileId)
          .single()
        setIsFollowing(!!followData)
      }

      // Followers count
      const { count: fCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', profileId)
      
      setFollowersCount(fCount || 0)

    } catch (error: any) {
      console.error('Error loading profile:', error.message)
      toast.error("Erreur lors du chargement du profil.")
    } finally {
      setLoading(false)
    }
  }, [targetUserId, supabase, router])

  useEffect(() => {
    fetchProfileData()
  }, [fetchProfileData])

  const handleFollow = async () => {
    if (!currentUserId || !profile?.id) return
    setFollowLoading(true)

    try {
      if (isFollowing) {
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', currentUserId)
          .eq('following_id', profile.id)
        if (error) throw error
        
        setIsFollowing(false)
        setFollowersCount(prev => prev - 1)
      } else {
        const { error } = await supabase
          .from('follows')
          .insert({
            follower_id: currentUserId,
            following_id: profile.id
          })
        if (error) throw error
        
        setIsFollowing(true)
        setFollowersCount(prev => prev + 1)
        
        // Track event
        posthog.capture('user_followed', {
          target_user_id: profile.id,
          follower_id: currentUserId
        })
        
        // Notify
        await supabase.from('notifications').insert({
          user_id: profile.id,
          title: 'Nouveau follower !',
          content: `Un étudiant a commencé à vous suivre.`,
          type: 'info',
          link: `/profile/${currentUserId}`
        })
        
        toast.success("Nouveau follower !")
        await awardPoints(5) // Follow points
      }
    } catch (error: any) {
      toast.error("Action impossible: " + error.message)
    } finally {
      setFollowLoading(false)
    }
  }

  const awardPoints = async (amount: number) => {
    const isOwnerOfProfile = profile?.id === currentUserId
    if (!profile || !currentUserId || isOwnerOfProfile) return
    try {
      const { error } = await supabase.rpc('increment_reputation', { 
        user_id: currentUserId, 
        amount 
      })
      if (error) {
        // Fallback if RPC not defined yet
        const { error: updateError } = await supabase
          .from('users')
          .update({ reputation_points: (profile.reputation_points || 0) + amount })
          .eq('id', currentUserId)
        if (updateError) throw updateError
      }
      
      setProfile(prev => prev ? { ...prev, reputation_points: (prev.reputation_points || 0) + amount } : prev)
      toast.success(`+${amount} points de réputation !`)

      // Check for new badges
      const newBadgeTypes = checkBadges({ ...profile, reputation_points: (profile.reputation_points || 0) + amount }, badges)
      for (const type of newBadgeTypes) {
        await supabase.from('user_badges').insert({ user_id: currentUserId, badge_type: type })
        toast.info(`Nouveau badge débloqué : ${BADGE_DEFINITIONS[type].label} !`)
      }
      if (newBadgeTypes.length > 0) fetchProfileData()

    } catch (err) {
      console.error('Error awarding points:', err)
    }
  }

  const handleSave = async (updatedData: any) => {
    if (!profile) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('users')
        .update(updatedData)
        .eq('id', profile.id)

      if (error) throw error
      setProfile(prev => prev ? { ...prev, ...updatedData } : prev)
      
      // Track event
      posthog.capture('profile_updated', {
        fields: Object.keys(updatedData)
      })
      
      toast.success("Profil mis à jour !")
      await awardPoints(10) // Profile update points
      return true
    } catch (error: any) {
      toast.error("Erreur de sauvegarde: " + error.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (file: File) => {
    if (!currentUserId) return
    setAvatarUploading(true)
    try {
      const publicUrl = await uploadToCloudinary(file, `profiles/${currentUserId}`)
      const { error: updateError } = await supabase.from('users').update({ avatar_url: publicUrl }).eq('id', currentUserId)
      if (updateError) throw updateError

      setProfile(prev => prev ? { ...prev, avatar_url: publicUrl } : prev)
      toast.success("Avatar mis à jour via Cloudinary !")
    } catch (error: any) {
      toast.error("Erreur lors de l'upload Cloudinary: " + error.message)
    } finally {
      setAvatarUploading(false)
    }
  }

  const handleBannerUpload = async (file: File) => {
    if (!profile) return
    setSaving(true)
    try {
      const publicUrl = await uploadToCloudinary(file, `banners/${profile.id}`)
      const { error: updateError } = await supabase.from('users').update({ banner_url: publicUrl }).eq('id', profile.id)
      if (updateError) throw updateError

      setProfile(prev => prev ? { ...prev, banner_url: publicUrl } : prev)
      toast.success("Bannière mise à jour !")
    } catch (error: any) {
      toast.error("Erreur bannière: " + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDocUpload = async (docData: { title: string, category: string, description: string, file: File, isPublic: boolean }) => {
    if (!currentUserId) return false
    setDocUploading(true)
    try {
      const ext = docData.file.name.split('.').pop()
      const fileName = `${Date.now()}-${docData.title.replace(/\s+/g, '_')}.${ext}`
      const path = `${currentUserId}/${fileName}`
      const { error: uploadError } = await supabase.storage.from('user-documents').upload(path, docData.file)
      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage.from('user-documents').getPublicUrl(path)
      const { data, error } = await supabase.from('user_documents').insert({
        user_id: currentUserId,
        title: docData.title,
        category: docData.category,
        description: docData.description,
        file_url: publicUrl,
        file_type: docData.file.type,
        file_size: docData.file.size,
        is_public: docData.isPublic
      }).select().single()
      
      if (error) throw error
      setUserDocs(prev => [data, ...prev])
      toast.success("Document publié !")
      await awardPoints(15) // Document upload points
      return true
    } catch (error: any) {
      toast.error("Erreur doc mapping: " + error.message)
      return false
    } finally {
      setDocUploading(false)
    }
  }

  const handleDeleteDoc = async (docId: string, fileUrl: string) => {
    try {
      const path = fileUrl.split('user-documents/').pop()
      if (path) await supabase.storage.from('user-documents').remove([decodeURIComponent(path)])
      await supabase.from('user_documents').delete().eq('id', docId)
      setUserDocs(prev => prev.filter(d => d.id !== docId))
      toast.success("Document supprimé")
    } catch (err) {
      toast.error("Erreur suppression")
    }
  }

  const handleRequestAction = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      const { error } = await supabase.from('help_requests').update({ status }).eq('id', requestId)
      if (error) throw error
      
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
      setHelpRequests(prev => prev.filter(req => req.id !== requestId))
      toast.success(status === 'accepted' ? "Demande acceptée" : "Demande refusée")
    } catch (err) {
      toast.error("Erreur action demande")
    }
  }

  return {
    profile,
    projects,
    userDocs,
    userClubs,
    helpRequests,
    badges,
    loading,
    saving,
    currentUserId,
    isFollowing,
    followersCount,
    followLoading,
    avatarUploading,
    docUploading,
    handleFollow,
    handleSave,
    handleAvatarUpload,
    handleBannerUpload,
    handleDocUpload,
    handleDeleteDoc,
    handleRequestAction,
    isOwner: profile?.id === currentUserId
  }
}
