'use client'

import React, { useRef } from 'react'
import NextImage from 'next/image'
import Link from 'next/link'
import { 
  Edit, MessageCircle, Plus, Camera, ShoppingBag, 
  CheckCircle, Loader2, MapPin, GraduationCap,
  Users, Award, TrendingUp, Calendar, Zap,
  Briefcase, Globe, Sparkles
} from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Profile } from '@/hooks/use-profile'
import { ROLE_LABELS } from '@/lib/constants'

interface ProfileHeaderProps {
  profile: Profile
  isOwner: boolean
  isFollowing: boolean
  followLoading: boolean
  followersCount: number
  onFollow: () => void
  onEdit: () => void
  onAvatarUpload: (file: File) => void
  onBannerUpload: (file: File) => void
}

const BANNER_COLORS = [
  { id: 'blue', from: 'from-blue-600', via: 'via-indigo-500', to: 'to-violet-700' },
  { id: 'emerald', from: 'from-emerald-500', via: 'via-teal-500', to: 'to-cyan-700' },
  { id: 'violet', from: 'from-violet-500', via: 'via-purple-500', to: 'to-fuchsia-700' },
  { id: 'amber', from: 'from-amber-400', via: 'via-orange-500', to: 'to-red-600' },
  { id: 'rose', from: 'from-rose-500', via: 'via-pink-500', to: 'to-purple-700' },
  { id: 'slate', from: 'from-slate-600', via: 'via-slate-700', to: 'to-slate-900' },
]

function getBannerClasses(colorId: string) {
  const found = BANNER_COLORS.find(c => c.id === colorId)
  return found ? `${found.from} ${found.via} ${found.to}` : 'from-blue-600 via-indigo-500 to-violet-700'
}

export default function ProfileHeader({
  profile,
  isOwner,
  isFollowing,
  followLoading,
  followersCount,
  onFollow,
  onEdit,
  onAvatarUpload,
  onBannerUpload
}: ProfileHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const bannerGradient = getBannerClasses(profile?.banner_color || 'blue')

  const getReputationTitle = (points: number) => {
    if (points >= 1000) return { label: 'Légende', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    if (points >= 500) return { label: 'Mentor Élite', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' }
    if (points >= 200) return { label: 'Expert', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' }
    if (points >= 50) return { label: 'Contributeur', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' }
    return { label: 'Novice', color: 'text-white/40 bg-white/5 border-white/10' }
  }

  const repTitle = getReputationTitle(profile?.reputation_points || 0)
  return (
    <div className="relative mb-12 animate-blur-in">
      {/* Background Decorative Mesh Glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none opacity-50" />
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none opacity-50" />

      {/* Main Container */}
      <div className="relative z-10">
        
        {/* Banner Section - Tighter & Minimalist */}
        <div 
          className={cn(
            "relative h-48 sm:h-64 rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br transition-all duration-1000",
            bannerGradient
          )}
        >
          {profile?.banner_url && (
            <NextImage 
              src={profile.banner_url} 
              alt="Banner" 
              fill 
              className="object-cover" 
              priority 
            />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-80" />

          {/* Banner Actions */}
          {isOwner && (
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
              <button
                onClick={onEdit}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest border border-white/20 hover:bg-white/20 transition-all shadow-xl"
              >
                <Edit className="w-3.5 h-3.5" /> 
                <span className="hidden sm:inline">Modifier</span>
              </button>
            </div>
          )}
        </div>

        {/* Profile Info Overlay - Tighter & Balanced Scales */}
        <div className="max-w-5xl mx-auto px-4 sm:px-8 -mt-14 sm:-mt-20 relative">
          <div className="flex flex-col sm:flex-row gap-6 items-end sm:items-center">
            
            {/* Avatar - Minimalist & Perfectly Proportioned */}
            <div className="relative group/avatar animate-slide-up">
              <div className="relative p-1 rounded-full bg-[#020617] border border-white/5 shadow-2xl">
                <Avatar className="w-32 h-32 sm:w-52 sm:h-52 rounded-full border border-white/10 overflow-hidden bg-slate-900 shadow-2xl shadow-indigo-500/10 ring-8 ring-white/[0.02] transition-transform duration-500 group-hover/avatar:scale-105">
                  {profile?.avatar_url && <AvatarImage src={profile.avatar_url} className="object-cover" />}
                  <AvatarFallback className="bg-slate-950 text-6xl font-black text-white/5 italic">
                    {profile?.full_name?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                {isOwner && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm opacity-0 group-hover/avatar:opacity-100 transition-all duration-300 rounded-full"
                  >
                    <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shadow-2xl">
                      <Camera className="w-5 h-5" />
                    </div>
                  </button>
                )}
              </div>

              {isOwner && (
                <input 
                  ref={fileInputRef} 
                  type="file" 
                  className="hidden" 
                  onChange={e => e.target.files?.[0] && onAvatarUpload(e.target.files[0])} 
                />
              )}
            </div>

            {/* Info and Stats Container - Minimalist Refactor */}
            <div 
              className="flex-1 w-full bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 animate-slide-up"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="text-center sm:text-left space-y-3">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight italic">
                    {profile?.full_name}
                  </h1>
                  {profile?.verified && (
                    <CheckCircle className="w-4 h-4 text-primary" />
                  )}
                </div>
                
                <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-white/30">
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" /> {profile?.university || 'Étudiant'}
                  </span>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/5" />
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {profile?.location || 'Afrique'}
                  </span>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/5" />
                  <span className="flex items-center gap-1.5 text-primary-400/60">
                    <Zap className="w-3.5 h-3.5" /> {repTitle.label}
                  </span>
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-6 px-6 py-3 rounded-2xl bg-white/[0.04] border border-white/10 shadow-inner shadow-white/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-base font-black text-white leading-tight">{followersCount}</span>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-white/20">Abonnés</span>
                    </div>
                  </div>
                  <div className="w-[1px] h-8 bg-white/10" />
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-base font-black text-white leading-tight">{profile?.reputation_points || 0}</span>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-white/20">Points</span>
                    </div>
                  </div>
                </div>

                {!isOwner && (
                  <button
                    onClick={onFollow}
                    disabled={followLoading}
                    className={cn(
                      "px-5 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-[0.2em] transition-all",
                      isFollowing 
                        ? "bg-white/5 text-white/40 border border-white/10" 
                        : "bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95"
                    )}
                  >
                    {followLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (isFollowing ? 'Abonné' : 'Suivre')}
                  </button>
                )}
              </div>
            </div>
          </div>
          
          {/* Integrated Bio Section */}
          <div 
            className="mt-8 px-6 sm:px-12 animate-slide-up"
            style={{ animationDelay: '0.2s' }}
          >
             <div className="max-w-3xl">
                <p className="text-lg sm:text-xl text-white/40 leading-relaxed font-medium italic">
                  {profile?.bio ? `"${profile.bio}"` : "Explorateur de connaissances, créateur de projets et futur leader du Tech Campus."}
                </p>
                <div className="mt-6 flex items-center gap-4">
                   {profile?.is_open_to_work && (
                     <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                       <Briefcase className="w-3.5 h-3.5" />
                       Open to Work
                     </div>
                   )}
                   {profile?.portfolio_url && (
                     <a href={profile.portfolio_url} target="_blank" className="flex items-center gap-2 text-white/40 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest">
                       <Globe className="w-3.5 h-3.5" />
                       Portfolio Web
                     </a>
                   )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
