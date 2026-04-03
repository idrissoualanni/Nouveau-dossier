'use client'

import React from 'react'
import Link from 'next/link'
import { Plus, Rocket, Sparkles, Layout } from 'lucide-react'
import dynamic from 'next/dynamic'
import { Project } from '@/hooks/use-profile'
import { Badge } from '@/components/ui/badge'

const ProjectCard = dynamic(() => import('@/components/ProjectCard'), {
  ssr: false,
  loading: () => <div className="h-64 bg-white/5 animate-pulse rounded-[2.5rem] border border-white/5" />
})

interface ProfileProjectsProps {
  projects: Project[]
  isOwner: boolean
  userName?: string
}

export default function ProfileProjects({ projects, isOwner, userName }: ProfileProjectsProps) {
  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-4 animate-slide-up">
        <div>
           <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">
                {isOwner ? 'Mes Projets' : `Réalisations`}
              </h2>
              <Badge variant="glass" className="bg-white/5 text-white/20 border-white/5 rounded-lg text-[10px] font-black tracking-widest">
                {projects.length} ACTIFS
              </Badge>
           </div>
           <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Portfolio & Initiatives en cours</p>
        </div>
        
        {isOwner && (
          <Link 
            href="/projects/new" 
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:from-primary/90 hover:to-indigo-500 hover:scale-[1.02] active:scale-[0.98] transition-all border border-white/10"
          >
            <Plus className="w-4 h-4" /> Nouveau projet
          </Link>
        )}
      </div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <div
              key={project.id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-24 flex flex-col items-center justify-center text-center px-4 rounded-[4rem] border border-dashed border-white/10 bg-white/[0.01] relative overflow-hidden group animate-blur-in">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.05),transparent)] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10">
            <div className="w-24 h-24 rounded-[3rem] bg-white/[0.03] border border-white/5 flex items-center justify-center mb-8 mx-auto shadow-2xl transition-transform group-hover:scale-110">
              <Rocket className="w-10 h-10 text-white/10" />
            </div>
            <h4 className="text-white/40 text-sm font-black uppercase tracking-[0.4em] mb-2 text-center w-full flex items-center justify-center gap-3">
               Aucun Projet <Sparkles className="w-4 h-4" />
            </h4>
            <p className="text-white/10 text-xs font-bold uppercase tracking-widest leading-relaxed max-w-[280px] mx-auto italic">
              {isOwner 
                ? "Il est temps de lancer votre première initiative et d'impacter le campus." 
                : "Cet étudiant explore encore ses futures opportunités."}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
