'use client'

import { useRef } from 'react'
import NextImage from 'next/image'
import Link from 'next/link'
import {
  Edit, Camera, CheckCircle, MapPin, GraduationCap,
  Briefcase, Globe, Loader2, Zap, Flame, MessageCircle,
  Github, Linkedin
} from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { HoverCard, HoverCardTrigger, HoverCardContent } from '@/components/ui/hover-card'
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

const BANNER_GRADIENTS: Record<string, string> = {
  blue:    'from-[#0f1f3d] via-[#0d1a4a] to-background',
  emerald: 'from-[#062a1e] via-[#0a3d2d] to-background',
  violet:  'from-[#12063d] via-[#1a0d50] to-background',
  amber:   'from-[#2a1500] via-[#3d1f00] to-background',
  rose:    'from-[#2a0614] via-[#4a0f2a] to-background',
  slate:   'from-[#0f1625] via-[#131d2e] to-background',
}

const REP_CONFIG: Record<string, { label: string; glow: string; ring: string; dot: string }> = {
  legend:      { label: 'Legende',       glow: 'shadow-rose-500/40',    ring: 'from-rose-400 via-pink-500 to-rose-600',       dot: 'bg-rose-500/10 border-rose-500/20 text-rose-400'     },
  elite:       { label: 'Mentor Elite',  glow: 'shadow-amber-500/40',   ring: 'from-amber-400 via-yellow-400 to-amber-600',   dot: 'bg-amber-500/10 border-amber-500/20 text-amber-400'  },
  expert:      { label: 'Expert',        glow: 'shadow-sky-500/40',     ring: 'from-sky-400 via-blue-400 to-indigo-500',      dot: 'bg-sky-500/10 border-sky-500/20 text-sky-400'        },
  contributor: { label: 'Contributeur',  glow: 'shadow-emerald-500/40', ring: 'from-emerald-400 via-teal-400 to-emerald-600', dot: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
  novice:      { label: 'Novice',        glow: 'shadow-white/5',        ring: 'from-white/20 via-white/10 to-white/5',        dot: 'bg-white/5 border-white/10 text-muted-foreground/70'            },
}

function getRep(points: number) {
  if (points >= 1000) return REP_CONFIG.legend
  if (points >= 500)  return REP_CONFIG.elite
  if (points >= 200)  return REP_CONFIG.expert
  if (points >= 50)   return REP_CONFIG.contributor
  return REP_CONFIG.novice
}

export default function ProfileHeader({
  profile, isOwner, isFollowing, followLoading, followersCount,
  onFollow, onEdit, onAvatarUpload, onBannerUpload,
}: ProfileHeaderProps) {
  const avatarRef = useRef<HTMLInputElement>(null)
  const bannerRef  = useRef<HTMLInputElement>(null)
  const rep        = getRep(profile?.reputation_points || 0)
  const bannerGrad = BANNER_GRADIENTS[profile?.banner_color || 'blue']
  const initial    = profile?.full_name?.charAt(0)?.toUpperCase() || '?'

  const metaParts = [
    profile?.location  ? { icon: MapPin,        text: profile.location  } : null,
    profile?.university ? { icon: GraduationCap, text: profile.university } : null,
    profile?.major      ? { icon: null,           text: profile.major     } : null,
  ].filter(Boolean) as { icon: any; text: string }[]

  return (
    <div className="relative mb-8 animate-blur-in">

      {/* 1. BANNER */}
      <div className="relative overflow-hidden" style={{ height: '220px' }}>
        {/* Gradient base */}
        <div className={cn('absolute inset-0 bg-gradient-to-br', bannerGrad)} />

        {/* Optional banner photo */}
        {profile?.banner_url && (
          <NextImage
            src={profile.banner_url}
            alt="Banniere"
            fill
            className="object-cover mix-blend-luminosity opacity-25"
            priority
          />
        )}

        {/* Subtle geometric lines */}
        <div className="absolute inset-0 overflow-hidden opacity-[0.05]">
          <div className="absolute top-0 left-[25%] w-px h-full bg-white" />
          <div className="absolute top-0 left-[70%] w-px h-full bg-white" />
          <div className="absolute top-[50%] left-0 w-full h-px bg-white" />
        </div>

        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/30 to-transparent" />

        {/* Owner controls on banner */}
        {isOwner && (
          <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => bannerRef.current?.click()}
              className="h-7 px-2.5 bg-black/50 backdrop-blur-md text-muted-foreground border border-white/10 hover:bg-black/70 hover:text-white text-[9px] font-black uppercase tracking-widest"
            >
              <Camera className="w-3 h-3 mr-1" />
              <span className="hidden sm:inline">Banniere</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="h-7 px-2.5 bg-black/50 backdrop-blur-md text-muted-foreground border border-white/10 hover:bg-black/70 hover:text-white text-[9px] font-black uppercase tracking-widest"
            >
              <Edit className="w-3 h-3 mr-1" />
              <span className="hidden sm:inline">Editer</span>
            </Button>
          </div>
        )}

        {/* Hidden inputs */}
        {isOwner && (
          <>
            <input ref={bannerRef} type="file" accept="image/*" className="hidden"
              onChange={e => e.target.files?.[0] && onBannerUpload(e.target.files[0])} />
            <input ref={avatarRef} type="file" accept="image/*" className="hidden"
              onChange={e => e.target.files?.[0] && onAvatarUpload(e.target.files[0])} />
          </>
        )}
      </div>

      {/* 2. AVATAR + ACTION BUTTONS ROW */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-end justify-between -mt-12 sm:-mt-14 relative z-10">

          {/* Avatar */}
          <div className="group/av relative shrink-0">
            <HoverCard>
              <HoverCardTrigger asChild>
                <div className={cn(
                  'p-[2px] rounded-2xl bg-gradient-to-br shadow-2xl cursor-pointer',
                  rep.ring,
                  rep.glow,
                )}>
                  <div className="p-[3px] rounded-[calc(1rem-2px)] bg-background">
                    <Avatar className="w-24 h-24 sm:w-[120px] sm:h-[120px] rounded-xl border border-white/5 overflow-hidden bg-background">
                      {profile?.avatar_url && <AvatarImage src={profile.avatar_url} className="object-cover" />}
                      <AvatarFallback className="bg-blue-600/10 text-4xl sm:text-5xl font-black text-blue-400/40 italic">
                        {initial}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </HoverCardTrigger>
              <HoverCardContent side="bottom" align="start" className="bg-card border border-white/10 p-3">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 rounded-xl">
                    {profile?.avatar_url && <AvatarImage src={profile.avatar_url} className="object-cover" />}
                    <AvatarFallback className="bg-muted/30 text-muted-foreground/70 font-black text-sm">{initial}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-white text-xs font-black uppercase tracking-tight">{profile?.full_name}</p>
                    <p className="text-muted-foreground/70 text-[10px] font-bold">{rep.label} — {profile?.reputation_points || 0} pts</p>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>

            {/* Rep badge below avatar */}
            <div className={cn(
              'absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-widest whitespace-nowrap backdrop-blur-md',
              rep.dot,
            )}>
              <span className="flex items-center gap-1">
                <Zap className="w-2.5 h-2.5" />
                {rep.label}
              </span>
            </div>

            {/* Camera overlay on hover */}
            {isOwner && (
              <button
                onClick={() => avatarRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm opacity-0 group-hover/av:opacity-100 transition-all duration-200 rounded-xl"
              >
                <Camera className="w-6 h-6 text-white drop-shadow-xl" />
              </button>
            )}
          </div>

          {/* Action buttons (top right) */}
          <div className="flex items-center gap-2 pb-1">
            {isOwner ? (
              <Button
                variant="outline"
                size="sm"
                onClick={onEdit}
                className="h-8 px-3 bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:text-white text-[9px] font-black uppercase tracking-widest"
              >
                <Edit className="w-3.5 h-3.5 mr-1.5" />
                Modifier le profil
              </Button>
            ) : (
              <>
                <Button
                  onClick={onFollow}
                  disabled={followLoading}
                  variant={isFollowing ? 'outline' : 'default'}
                  size="sm"
                  className={cn(
                    'h-8 px-4 text-[9px] font-black uppercase tracking-[0.15em]',
                    !isFollowing && 'shadow-lg shadow-primary/25',
                    isFollowing && 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:text-muted-foreground'
                  )}
                >
                  {followLoading
                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    : isFollowing ? 'Abonne·e' : 'Suivre'
                  }
                </Button>
                <Link
                  href="/messages"
                  className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-muted-foreground hover:bg-white/10 hover:text-white transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-[9px] font-black uppercase tracking-widest">Message</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* 3. NAME + VERIFIED + REP DOT */}
        <div className="mt-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h1 className="text-[28px] sm:text-[40px] font-black text-white uppercase italic tracking-[-0.03em] leading-none break-words">
            {profile?.full_name}
          </h1>
          {profile?.verified && (
            <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0 mb-1" />
          )}
          {profile?.role && (
            <Badge variant="glass" className="text-[9px] font-black uppercase tracking-widest ml-1">
              {ROLE_LABELS[profile.role] || profile.role}
            </Badge>
          )}
        </div>

        {/* 4. LOCATION / UNIVERSITE / MAJOR */}
        {metaParts.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
            {metaParts.map((part, i) => (
              <span key={i} className="flex items-center gap-x-2">
                {i > 0 && <span className="text-white/10">·</span>}
                <span className="flex items-center gap-1">
                  {part.icon && <part.icon className="w-3 h-3 shrink-0" />}
                  {part.text}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* 5. STATS — Abonnes | Pts | Streak */}
        <div className="mt-4 flex items-center gap-0 w-fit rounded-xl bg-muted/40 border border-white/[0.07] overflow-hidden">
          <div className="px-4 py-2.5 text-center">
            <div className="text-lg sm:text-xl font-black text-white leading-none tabular-nums">{followersCount}</div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/50 mt-0.5">Abonnes</div>
          </div>
          <Separator orientation="vertical" className="self-stretch bg-muted/70 w-px h-auto" />
          <div className="px-4 py-2.5 text-center">
            <div className="text-lg sm:text-xl font-black text-white leading-none tabular-nums">{profile?.reputation_points || 0}</div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/50 mt-0.5">Points</div>
          </div>
          {(profile?.streak_days || 0) > 0 && (
            <>
              <Separator orientation="vertical" className="self-stretch bg-muted/70 w-px h-auto" />
              <div className="px-4 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-black text-amber-400 leading-none tabular-nums flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  {profile.streak_days}
                </div>
                <div className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/50 mt-0.5">Streak</div>
              </div>
            </>
          )}
        </div>

        {/* 6. BIO */}
        {profile?.bio && (
          <blockquote className="mt-5 pl-4 border-l-2 border-primary/30 max-w-2xl">
            <p className="text-muted-foreground text-sm sm:text-[15px] leading-relaxed font-medium italic">
              &ldquo;{profile.bio}&rdquo;
            </p>
          </blockquote>
        )}

        {/* 7. SKILLS */}
        {(profile?.skills?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {profile.skills.slice(0, 10).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-muted/60 text-muted-foreground border border-border">
                {skill}
              </Badge>
            ))}
            {profile.skills.length > 10 && (
              <Badge variant="glass" className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
                +{profile.skills.length - 10}
              </Badge>
            )}
          </div>
        )}

        {/* Status badges */}
        {(profile?.is_open_to_work || profile?.is_entrepreneur) && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {profile?.is_open_to_work && (
              <Badge variant="glass-emerald" className="text-[9px] font-black uppercase tracking-widest px-3 py-1 h-auto rounded-full">
                <Briefcase className="w-3 h-3 mr-1.5" />
                Open to Work
              </Badge>
            )}
            {profile?.is_entrepreneur && (
              <Badge variant="glass-amber" className="text-[9px] font-black uppercase tracking-widest px-3 py-1 h-auto rounded-full">
                <Zap className="w-3 h-3 mr-1.5" />
                Entrepreneur
              </Badge>
            )}
          </div>
        )}

        {/* 8. EXTERNAL LINKS */}
        {(profile?.portfolio_url || profile?.github_url || profile?.linkedin_url) && (
          <div className="flex flex-wrap items-center gap-4 mt-4">
            {profile?.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-muted-foreground/60 hover:text-foreground/70 text-xs font-bold uppercase tracking-widest transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
            )}
            {profile?.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-muted-foreground/60 hover:text-sky-400 text-xs font-bold uppercase tracking-widest transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" />
                LinkedIn
              </a>
            )}
            {profile?.portfolio_url && (
              <a
                href={profile.portfolio_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-muted-foreground/60 hover:text-primary text-xs font-bold uppercase tracking-widest transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                Portfolio
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
