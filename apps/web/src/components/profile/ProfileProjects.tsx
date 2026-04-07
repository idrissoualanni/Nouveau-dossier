'use client'

import React from 'react'
import Link from 'next/link'
import NextImage from 'next/image'
import { Plus, Rocket, Sparkles, Heart, CalendarDays } from 'lucide-react'
import { Card, CardHeader, CardContent, CardFooter, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Project } from '@/hooks/use-profile'
import { cn } from '@/lib/utils'

interface ProfileProjectsProps {
  projects: Project[]
  isOwner: boolean
  userName?: string
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ProfileProjects({ projects, isOwner, userName }: ProfileProjectsProps) {
  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-xl font-black text-white uppercase tracking-tighter">
              {isOwner ? 'Mes Projets' : 'Realisations'}
            </h2>
            <Badge variant="glass" className="text-[9px] font-black uppercase tracking-widest rounded-lg">
              {projects.length} actifs
            </Badge>
          </div>
          <p className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.3em]">
            Portfolio & Initiatives
          </p>
        </div>

        {isOwner && (
          <Link
            href="/projects/new"
            className={cn(buttonVariants({ size: 'sm' }), 'shadow-lg shadow-primary/20 text-[10px] font-black uppercase tracking-[0.15em]')}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Nouveau projet
          </Link>
        )}
      </div>

      {/* Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((project, index) => {
            const hasImage = project.media_urls?.length > 0
            const previewImg = hasImage ? project.media_urls[0] : null

            return (
              <Link key={project.id} href={`/projects/${project.id}`} className="group block">
                <Card
                  className={cn(
                    'bg-muted/30 border-white/[0.07] ring-0 text-white h-full flex flex-col',
                    'transition-all duration-300',
                    'hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/10 hover:border-white/15',
                    'animate-slide-up'
                  )}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Image preview */}
                  {previewImg && (
                    <div className="relative h-36 overflow-hidden rounded-t-xl">
                      <NextImage
                        src={previewImg}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/80 to-transparent" />
                    </div>
                  )}

                  <CardHeader className={cn('pb-0', !previewImg && 'pt-5')}>
                    <CardTitle className="text-white font-black text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {project.title}
                    </CardTitle>
                    {project.description && (
                      <CardDescription className="text-muted-foreground text-xs leading-relaxed line-clamp-2 mt-1">
                        {project.description}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent className="flex-1 pt-3 pb-0">
                    {project.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.skills.slice(0, 4).map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 bg-muted/60 text-white/35 border-border rounded-full"
                          >
                            {skill}
                          </Badge>
                        ))}
                        {project.skills.length > 4 && (
                          <Badge variant="glass" className="text-[8px] font-bold rounded-full px-2 py-0.5">
                            +{project.skills.length - 4}
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="bg-transparent border-t border-border mt-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-muted-foreground/60 text-[10px] font-bold">
                      <Heart className="w-3 h-3" />
                      {project.likes_count ?? 0}
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground/50 text-[10px] font-bold">
                      <CalendarDays className="w-3 h-3" />
                      {formatDate(project.created_at)}
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            )
          })}
        </div>
      ) : (
        /* Empty state */
        <div className="py-20 flex flex-col items-center justify-center text-center px-4 rounded-3xl border border-dashed border-border bg-white/[0.01] relative overflow-hidden group animate-blur-in">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.05),transparent)] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10">
            <div className="w-20 h-20 rounded-2xl bg-muted/30 border border-white/5 flex items-center justify-center mb-6 mx-auto transition-transform group-hover:scale-110">
              <Rocket className="w-9 h-9 text-white/10" />
            </div>
            <h4 className="text-muted-foreground text-sm font-black uppercase tracking-[0.4em] mb-2 flex items-center justify-center gap-2">
              Aucun Projet <Sparkles className="w-4 h-4" />
            </h4>
            <p className="text-white/15 text-xs font-bold uppercase tracking-widest leading-relaxed max-w-[260px] mx-auto italic mb-6">
              {isOwner
                ? 'Lancez votre premiere initiative et impactez le campus.'
                : `${userName ?? 'Cet etudiant'} explore encore ses futures opportunites.`}
            </p>
            {isOwner && (
              <Link
                href="/projects/new"
                className={cn(buttonVariants({ size: 'sm' }), 'text-[9px] font-black uppercase tracking-widest shadow-primary/20 shadow-lg')}
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Creer un projet
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
