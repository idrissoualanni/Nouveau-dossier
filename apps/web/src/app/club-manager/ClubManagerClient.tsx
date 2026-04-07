'use client'

import Link from 'next/link'
import {
  Users, Settings, Plus, ChevronRight,
  ShieldCheck, Clock, CheckCircle, XCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Club {
  id: string
  name: string
  university: string | null
  description: string | null
  avatar_url: string | null
  status: 'pending' | 'active' | 'suspended'
  created_at: string
}

const statusConfig = {
  active:    { label: 'Actif',      icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  pending:   { label: 'En attente', icon: Clock,        color: 'text-amber-400',  bg: 'bg-amber-400/10 border-amber-400/20' },
  suspended: { label: 'Suspendu',   icon: XCircle,      color: 'text-red-400',    bg: 'bg-red-400/10 border-red-400/20' },
}

export default function ClubManagerClient({ clubs, userId }: { clubs: Club[]; userId: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">
            Mes <span className="text-blue-400">Clubs</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Gérez vos clubs et leurs membres</p>
        </div>
        <Link
          href="/clubs/new"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Créer un club
        </Link>
      </div>

      {/* Club cards */}
      {clubs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-blue-400" />
          </div>
          <p className="text-muted-foreground font-medium mb-1">Aucun club créé</p>
          <p className="text-muted-foreground/60 text-sm mb-6">Commencez par créer votre premier club.</p>
          <Link
            href="/clubs/new"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Créer un club
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {clubs.map((club) => {
            const status = statusConfig[club.status] ?? statusConfig.pending
            const StatusIcon = status.icon
            return (
              <div
                key={club.id}
                className="group flex items-center gap-4 p-4 rounded-xl bg-muted/30 border border-border hover:bg-muted/60 hover:border-white/10 transition-all"
              >
                {/* Avatar */}
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {club.avatar_url
                    ? <img src={club.avatar_url} alt={club.name} className="w-full h-full object-cover" />
                    : <span className="text-blue-400 font-black text-lg">{club.name[0]}</span>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground truncate">{club.name}</span>
                    <span className={cn('inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border', status.bg, status.color)}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </div>
                  {club.university && (
                    <p className="text-muted-foreground text-xs mt-0.5 truncate">{club.university}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/clubs/${club.id}`}
                    className="p-2 rounded-lg text-muted-foreground/70 hover:text-white hover:bg-muted/60 transition-colors"
                    title="Voir le club"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/clubs/${club.id}/manage`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-semibold border border-blue-600/20 transition-all"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Gérer
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Info card */}
      {clubs.length > 0 && (
        <div className="mt-8 p-4 rounded-xl bg-blue-600/5 border border-blue-600/15 flex gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white/80">Droits Responsable</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Vous pouvez approuver les membres, publier des annonces, et organiser des événements pour vos clubs actifs.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
