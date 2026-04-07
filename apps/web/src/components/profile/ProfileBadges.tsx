'use client'

import React from 'react'
import { 
  Award, Star, Zap, Shield, Target, Flame, Trophy, Sparkles, Medal,
  Rocket, Handshake, Users, GraduationCap
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/hooks/use-profile'

interface ProfileBadgesProps {
  badges: Badge[]
  userName: string
}

const BADGE_CONFIG: Record<string, { label: string, icon: any, color: string, glow: string, description: string }> = {
  'first_step': { 
    label: 'Premiers Pas', 
    icon: Rocket, 
    color: 'text-blue-400 bg-blue-500/10 border-indigo-500/20',
    glow: 'bg-blue-500/20',
    description: 'A publié son premier contenu sur Campus Connect.'
  },
  'helpful_peer': { 
    label: 'Pair Aidant', 
    icon: Handshake, 
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    glow: 'bg-rose-500/20',
    description: 'A aidé activement un autre étudiant sur son projet.'
  },
  'club_enthusiast': { 
    label: 'Passionné de Clubs', 
    icon: Users, 
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    glow: 'bg-emerald-500/20',
    description: 'Membre actif de plus de 3 clubs universitaires.'
  },
  'profile_complete': { 
    label: 'Identité Vérifiée', 
    icon: GraduationCap, 
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    glow: 'bg-amber-500/20',
    description: 'A complété son profil étudiant à 100%.'
  },
  'early_adopter': { 
    label: 'Pionnier du Campus', 
    icon: Star, 
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    glow: 'bg-amber-500/20',
    description: 'Membre de la première vague d\'étudiants ayant rejoint Connect.'
  },
  'top_contributor': { 
    label: 'Contributeur Élite', 
    icon: Flame, 
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    glow: 'bg-rose-500/20',
    description: 'A atteint 100 points de réputation grâce à ses partages.'
  },
  'mentor': { 
    label: 'Mentor Certifié', 
    icon: Shield, 
    color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    glow: 'bg-blue-500/20',
    description: 'Dédié à l\'entraide et au succès de ses pairs.'
  },
  'verified': { 
    label: 'Profil Certifié', 
    icon: Target, 
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    glow: 'bg-emerald-500/20',
    description: 'Profil officiellement certifié par l\'administration.'
  },
  'streak_master': { 
    label: 'Maître d\'Assiduité', 
    icon: Zap, 
    color: 'text-blue-400 bg-violet-500/10 border-violet-500/20',
    glow: 'bg-violet-500/20',
    description: 'Engagement quotidien exemplaire pendant plus de 7 jours.'
  },
  'default': { 
    label: 'Succès Débloqué', 
    icon: Award, 
    color: 'text-muted-foreground bg-white/5 border-white/10',
    glow: 'bg-white/10',
    description: 'Un accomplissement remarquable au sein de la communauté.'
  }
}

export default function ProfileBadges({ badges, userName }: ProfileBadgesProps) {
  if (badges.length === 0) return (
     <div className="mt-16 p-12 rounded-[3.5rem] bg-white/[0.02] border border-dashed border-white/10 flex flex-col items-center justify-center text-center animate-blur-in">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-muted-foreground/50 mb-4">
           <Medal className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-muted-foreground uppercase tracking-widest">En quête de succès</h3>
        <p className="text-sm text-muted-foreground/50 max-w-xs mt-2">Partagez vos projets et aidez la communauté pour débloquer vos premières distinctions.</p>
     </div>
  )

  return (
    <div className="mt-16">
      <div className="flex items-center justify-between mb-8 px-4 animate-slide-up">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-xl shadow-amber-500/5">
              <Trophy className="w-6 h-6" />
           </div>
           <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter sm:tracking-normal">Succès & Distinctions</h2>
              <p className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.3em]">Tableau d'honneur de {userName}</p>
           </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-muted-foreground text-[10px] font-black uppercase tracking-widest">
           <Sparkles className="w-3.5 h-3.5 text-amber-400" />
           {badges.length} Badge{badges.length > 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {badges.map((badge, index) => {
          const config = BADGE_CONFIG[badge.badge_type] || BADGE_CONFIG.default
          const Icon = config.icon

          return (
            <div
              key={badge.id}
              className={cn(
                "group relative p-8 rounded-[2.8rem] border backdrop-blur-3xl transition-all duration-500 overflow-hidden shadow-2xl hover:-translate-y-2 hover:scale-[1.02] animate-slide-up",
                config.color
              )}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Animated Glow Background */}
              <div className={cn(
                "absolute -right-8 -top-8 w-40 h-40 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-700",
                config.glow
              )} />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-white/[0.08] backdrop-blur-2xl border border-white/10 flex items-center justify-center text-current shadow-2xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                    <Icon className="w-7 h-7" />
                  </div>
                  <div className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 group-hover:text-muted-foreground transition-colors">
                    {new Date(badge.awarded_at).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-black text-white text-lg sm:text-xl tracking-tight leading-tight group-hover:translate-x-1 transition-transform">
                    {config.label}
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed font-medium">
                    {config.description}
                  </p>
                </div>

                <div className="pt-4 flex items-center gap-2">
                   <div className="h-[2px] flex-1 bg-muted/50" />
                   <Sparkles className="w-3 h-3 text-white/10 group-hover:text-amber-400 group-hover:animate-pulse transition-colors" />
                   <div className="h-[2px] w-8 bg-muted/50" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
