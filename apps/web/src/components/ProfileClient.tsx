'use client'

import { useState } from 'react'
import { Loader2, Sparkles, ShieldAlert, Calendar, Layout, UserCircle, ArrowLeft } from 'lucide-react'
import dynamic from 'next/dynamic'

// Components
import ProfileHeader from './profile/ProfileHeader'
import ProfileTabs, { TabType } from './profile/ProfileTabs'
import ProfileProjects from './profile/ProfileProjects'
import ProfileDocuments from './profile/ProfileDocuments'
import ProfileClubs from './profile/ProfileClubs'
import ProfileRequests from './profile/ProfileRequests'
import ProfileBadges from './profile/ProfileBadges'
import ProfileEditModal from './ProfileEditModal'

// Hooks
import { useProfile } from '@/hooks/use-profile'

const CalendarClient = dynamic(() => import('@/components/CalendarClient'), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] flex flex-col items-center justify-center bg-white/[0.02] border border-white/5 rounded-[3.5rem] animate-pulse">
      <div className="relative">
        <Loader2 className="w-12 h-12 text-primary/20 animate-spin" />
        <Calendar className="w-6 h-6 text-primary absolute inset-0 m-auto" />
      </div>
      <span className="mt-6 text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">Initialisation de l'agenda universitaire...</span>
    </div>
  )
})

export default function ProfileClient({ targetUserId }: { targetUserId?: string }) {
  const {
    profile,
    projects,
    userDocs,
    userClubs,
    helpRequests,
    badges,
    loading,
    saving,
    isFollowing,
    followersCount,
    followLoading,
    avatarUploading,
    handleFollow,
    handleSave,
    handleAvatarUpload,
    handleBannerUpload,
    handleDocUpload,
    handleDeleteDoc,
    handleRequestAction,
    isOwner
  } = useProfile(targetUserId)

  const [activeTab, setActiveTab] = useState<TabType>('projects')
  const [isEditing, setIsEditing] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] pt-16 sm:pt-28 pb-24 relative overflow-hidden">
        {/* Background Elements */}
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <div className="absolute top-[10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[140px]" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Banner Skeleton */}
          <div className="relative h-[250px] sm:h-[350px] rounded-[2.5rem] bg-white/[0.03] border border-white/5 animate-pulse overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-[#020617] to-transparent opacity-60" />
          </div>

          <div className="max-w-5xl mx-auto px-6 sm:px-12 -mt-24 relative">
            <div className="flex flex-col lg:flex-row gap-8 items-end lg:items-center">
              {/* Avatar Skeleton */}
              <div className="p-1.5 rounded-[3rem] bg-[#020617] border border-white/5 inline-block shadow-2xl relative z-10 animate-pulse">
                <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[2.8rem] bg-white/5 border-[4px] border-[#020617] flex items-center justify-center">
                  <UserCircle className="w-12 h-12 text-white/5" />
                </div>
              </div>

              {/* Info Container Skeleton */}
              <div className="flex-1 w-full bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6 animate-pulse">
                <div className="text-center sm:text-left space-y-3 flex-1">
                  <div className="h-8 w-40 bg-white/10 rounded-lg mx-auto sm:mx-0" />
                  <div className="h-4 w-24 bg-white/5 rounded-md mx-auto sm:mx-0" />
                </div>
                <div className="flex items-center gap-6 px-6 py-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="w-12 h-8 bg-white/5 rounded-md" />
                  <div className="w-[1px] h-6 bg-white/10" />
                  <div className="w-12 h-8 bg-white/5 rounded-md" />
                </div>
              </div>
            </div>

            <div className="py-24 flex flex-col items-center justify-center gap-4 text-white/10 animate-pulse">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Chargement...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 animate-blur-in">
        <div className="text-center space-y-12 max-w-sm">
          <div className="relative mx-auto w-32 h-32">
            <div className="absolute inset-0 bg-red-500/20 blur-3xl animate-pulse" />
            <div className="relative w-full h-full rounded-[3rem] bg-white/[0.02] border border-white/10 flex items-center justify-center shadow-2xl overflow-hidden backdrop-blur-xl">
              <ShieldAlert className="w-14 h-14 text-red-500/60" />
            </div>
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none italic">Profil Introuvable<span className="text-red-500">.</span></h2>
            <p className="text-white/20 text-xs font-bold uppercase tracking-widest leading-relaxed">
              L'étudiant recherché n'apparaît plus sur le radar du Campus Connect.
            </p>
          </div>
          <button 
            onClick={() => window.history.back()}
            className="group relative px-10 py-5 rounded-2xl bg-white/5 border border-white/10 overflow-hidden transition-all hover:border-white/20"
          >
            <div className="absolute inset-0 bg-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="flex items-center gap-3 relative z-10 text-white/60 text-xs font-black uppercase tracking-[0.3em] group-hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" /> Retourner au HUD
            </span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#020617] pt-12 sm:pt-20 pb-32 md:pb-24 relative overflow-hidden selection:bg-primary/40 selection:text-white animate-blur-in">
      {/* High-Fidelity Background Elements */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-[10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-indigo-600/5 blur-[160px]" />
        <div className="absolute top-[50%] right-[10%] w-[20%] h-[20%] rounded-full bg-violet-600/5 blur-[120px]" />
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-repeat opacity-[0.02]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Modern Header Section */}
        <ProfileHeader 
          profile={profile}
          isOwner={isOwner}
          isFollowing={isFollowing}
          followLoading={followLoading}
          followersCount={followersCount}
          onFollow={handleFollow}
          onEdit={() => setIsEditing(true)}
          onAvatarUpload={handleAvatarUpload}
          onBannerUpload={handleBannerUpload}
        />

        {/* Badges Section Integration */}
        <ProfileBadges badges={badges} userName={profile.full_name} />

        {/* Action Tabs with Layout Transitions */}
        <ProfileTabs 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isOwner={isOwner}
          hasRequests={helpRequests.length > 0}
          counts={{
            projects: projects.length,
            documents: userDocs.length,
            requests: helpRequests.length,
            clubs: userClubs.length
          }}
        />

        {/* Integrated Bio Section could also live here but it's now inside Header for better cohesion.
            We use this area for the main categorical content. */}
        
        <div className="mt-2 text-center sm:text-left mb-10 px-4">
           <div className="flex items-center gap-2 text-[10px] font-black text-white/10 uppercase tracking-[0.4em]">
              <Layout className="w-3.5 h-3.5" /> Contenu Actif
           </div>
        </div>

        {/* Content Area with Premium Fluid Transitions */}
        <div className="relative min-h-[400px]">
          <div key={activeTab} className="animate-slide-up">
            {activeTab === 'projects' && (
              <ProfileProjects 
                projects={projects} 
                isOwner={isOwner} 
                userName={profile.full_name} 
              />
            )}

            {activeTab === 'documents' && (
              <ProfileDocuments 
                documents={userDocs} 
                isOwner={isOwner}
                onUpload={handleDocUpload}
                onDelete={handleDeleteDoc}
                isUploading={false}
              />
            )}

            {activeTab === 'clubs' && (
              <ProfileClubs 
                clubs={userClubs} 
                isOwner={isOwner} 
                userName={profile.full_name} 
              />
            )}

            {activeTab === 'requests' && isOwner && (
              <ProfileRequests 
                requests={helpRequests} 
                onAction={handleRequestAction} 
              />
            )}

            {activeTab === 'agenda' && (
              <div className="glass-panel-premium rounded-[3.5rem] p-6 sm:p-12 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                <div className="relative z-10">
                  <CalendarClient />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Profile Edit Modal - Standardized Props */}
        <ProfileEditModal
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
          profile={profile}
          onSave={async (data) => {
            const success = await handleSave(data)
            if (success) setIsEditing(false)
          }}
          isSaving={saving}
          bannerUrl={profile.banner_url}
          onBannerUpload={async (e: React.ChangeEvent<HTMLInputElement>) => {
             const file = e.target.files?.[0]
             if (file) await handleBannerUpload(file)
          }}
        />
      </div>
    </div>
  )
}
