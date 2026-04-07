'use client'

import React from 'react'
import Link from 'next/link'
import { Users, ArrowRight } from 'lucide-react'

interface Club {
  id: string
  name: string
  description: string | null
  university: string | null
}

interface ProfileClubsProps {
  clubs: Club[]
  isOwner: boolean
  userName?: string
}

export default function ProfileClubs({ clubs, isOwner, userName }: ProfileClubsProps) {
  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-black text-white uppercase tracking-tight">
          Clubs & Associations
          <span className="ml-3 text-sm text-muted-foreground/50 font-bold">({clubs.length})</span>
        </h2>
        {!isOwner && (
          <Link href="/clubs" className="text-[10px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-[0.2em] flex items-center gap-2 transition-all">
            Découvrir tous les clubs <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>

      {clubs.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center px-4 rounded-[3rem] border-2 border-dashed border-white/5 bg-white/[0.01]">
          <div className="w-20 h-20 rounded-[2rem] bg-muted/30 flex items-center justify-center mb-6">
            <Users className="w-10 h-10 text-white/5" />
          </div>
          <p className="text-muted-foreground/70 text-sm italic">
            {isOwner ? "Vous n'avez rejoint aucun club." : `${userName?.split(' ')[0]} n'est membre d'aucun club.`}
          </p>
          {isOwner && (
            <Link 
              href="/clubs" 
              className="mt-6 px-8 py-3.5 rounded-2xl bg-white/5 text-white/80 text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all border border-white/5"
            >
              Parcourir les clubs
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {clubs.map((club) => (
            <Link 
              key={club.id} 
              href={`/clubs/${club.id}`}
              className="group p-6 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-blue-500/20 transition-all flex items-center gap-6 hover:-translate-y-1 active:scale-95"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-blue-500/10 group-hover:scale-110 transition-transform">
                {club.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-black text-white group-hover:text-blue-400 transition-colors">{club.name}</h3>
                <p className="text-[10px] text-muted-foreground/70 uppercase tracking-[0.2em] font-black mt-1 leading-relaxed">
                  {club.university || "Université inconnue"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
