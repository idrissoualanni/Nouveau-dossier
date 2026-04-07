'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import {
  Calendar, Tag as TagIcon, ExternalLink, Github, Globe,
  MessageSquare, Heart, Share2, ChevronLeft, ChevronRight,
  Loader2, ArrowRight, ShieldCheck, Zap, Star, X, Play,
} from 'lucide-react'

import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { getOptimizedUrl } from '@/lib/cloudinary'

interface Project {
  id: string
  title: string
  description: string
  content: string | null
  tags: string[]
  github_url: string | null
  live_url: string | null
  banner_url: string | null
  media_urls: string[]
  created_at: string
  user_id: string
  users: {
    full_name: string
    avatar_url: string
    university: string
  }
  journey: string | null
  resources: { name: string; url: string }[] | null
  skills: string[]
}

/* ─────────────────────────────────────────────
   CARROUSEL
───────────────────────────────────────────── */
function Carousel({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const touchStart = useRef<number | null>(null)

  const prev = useCallback(() => setCurrent(i => (i - 1 + images.length) % images.length), [images.length])
  const next = useCallback(() => setCurrent(i => (i + 1) % images.length), [images.length])

  // Keyboard navigation
  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setLightbox(i => ((i ?? 0) - 1 + images.length) % images.length)
      if (e.key === 'ArrowRight') setLightbox(i => ((i ?? 0) + 1) % images.length)
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, images.length])

  if (images.length === 0) return null

  const isVideo = (url: string) => /\.(mp4|webm|mov)$/i.test(url) || url.includes('/video/')

  return (
    <>
      {/* ── MAIN CAROUSEL ── */}
      <div className="relative rounded-2xl overflow-hidden bg-black/40 border border-border mb-10 select-none">

        {/* Main image */}
        <div
          className="relative aspect-video cursor-zoom-in"
          onClick={() => setLightbox(current)}
          onTouchStart={e => { touchStart.current = e.touches[0].clientX }}
          onTouchEnd={e => {
            if (touchStart.current === null) return
            const dx = e.changedTouches[0].clientX - touchStart.current
            if (dx < -50) next()
            else if (dx > 50) prev()
            touchStart.current = null
          }}
        >
          {isVideo(images[current]) ? (
            <video
              src={images[current]}
              className="w-full h-full object-cover"
              controls
              onClick={e => e.stopPropagation()}
            />
          ) : (
            <Image
              src={getOptimizedUrl(images[current], 1200)}
              alt={`Image ${current + 1}`}
              fill
              className="object-cover transition-opacity duration-300"
              sizes="(max-width: 768px) 100vw, 800px"
            />
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />

          {/* Counter */}
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 text-white text-xs font-bold backdrop-blur-sm">
            {current + 1} / {images.length}
          </span>

          {/* Expand hint */}
          <span className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-black/50 text-muted-foreground text-[10px] backdrop-blur-sm hidden sm:block">
            Cliquer pour agrandir
          </span>
        </div>

        {/* Prev / Next — only if multiple */}
        {images.length > 1 && (
          <>
            <button
              onClick={e => { e.stopPropagation(); prev() }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-all hover:scale-110"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={e => { e.stopPropagation(); next() }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-all hover:scale-110"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Dot indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={e => { e.stopPropagation(); setCurrent(i) }}
                className={cn(
                  'rounded-full transition-all duration-200',
                  i === current ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── THUMBNAILS ── */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-10">
          {images.map((url, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={cn(
                'relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200',
                i === current ? 'border-primary scale-105 shadow-lg shadow-primary/20' : 'border-white/10 opacity-50 hover:opacity-80'
              )}
            >
              {isVideo(url) ? (
                <div className="w-full h-full bg-white/5 flex items-center justify-center">
                  <Play className="w-4 h-4 text-muted-foreground" />
                </div>
              ) : (
                <Image src={getOptimizedUrl(url, 120)} alt={`Thumb ${i + 1}`} fill className="object-cover" sizes="64px" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* ── LIGHTBOX ── */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
            onClick={() => setLightbox(null)}
          >
            <X className="w-5 h-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
                onClick={e => { e.stopPropagation(); setLightbox(i => ((i ?? 0) - 1 + images.length) % images.length) }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
                onClick={e => { e.stopPropagation(); setLightbox(i => ((i ?? 0) + 1) % images.length) }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="relative max-w-5xl max-h-[85vh] w-full h-full"
            onClick={e => e.stopPropagation()}
          >
            <Image
              src={getOptimizedUrl(images[lightbox], 1600)}
              alt={`Image ${lightbox + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-muted-foreground text-sm">
            {lightbox + 1} / {images.length}
          </span>
        </div>
      )}
    </>
  )
}

/* ─────────────────────────────────────────────
   PAGE DÉTAIL
───────────────────────────────────────────── */
export default function ProjectDetailClient({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [likes, setLikes] = useState(0)
  const [isLiked, setIsLiked] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchProject()
  }, [projectId])

  const fetchProject = async () => {
    if (!projectId || projectId === 'undefined') { setLoading(false); return }

    setLoading(true)
    const { data: { user: authUser } } = await supabase.auth.getUser()

    const { data } = await supabase
      .from('projects')
      .select('*, users(full_name, avatar_url, university)')
      .eq('id', projectId)
      .single()

    if (data) {
      setProject(data as Project)

      const { count } = await supabase
        .from('project_likes')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', projectId)
      setLikes(count || 0)

      if (authUser) {
        const { data: likeData } = await supabase
          .from('project_likes').select('id')
          .eq('project_id', projectId).eq('user_id', authUser.id).maybeSingle()
        setIsLiked(!!likeData)
      }
    }
    setLoading(false)
  }

  const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { toast.error('Connecte-toi pour liker ce projet !'); return }

    if (isLiked) {
      const { error } = await supabase.from('project_likes').delete()
        .eq('project_id', projectId).eq('user_id', user.id)
      if (!error) { setIsLiked(false); setLikes(p => p - 1) }
    } else {
      const { error } = await supabase.from('project_likes').insert({ project_id: projectId, user_id: user.id })
      if (!error) { setIsLiked(true); setLikes(p => p + 1); toast.success('Projet liké !') }
    }
  }

  const handleShare = () => {
    if (!project) return
    if (navigator.share) {
      navigator.share({ title: project.title, url: window.location.href }).catch(console.error)
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Lien copié !')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-white mb-4">Projet introuvable</h1>
        <Link href="/feed" className="text-blue-400 hover:underline">Retour au fil d&apos;actualité</Link>
      </div>
    )
  }

  // Construire la liste des médias : media_urls en priorité, sinon banner_url
  const allMedia: string[] = project.media_urls?.length
    ? project.media_urls
    : project.banner_url ? [project.banner_url] : []

  return (
    <div className="min-h-screen pt-6 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Back */}
        <Link href="/feed" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-8 group">
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Retour au flux</span>
        </Link>

        {/* Header */}
        <div className="mb-8">
          {/* Tags */}
          {project.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {project.tags.map(tag => (
                <span key={tag} className="px-3 py-1 rounded-full bg-primary/20 text-blue-300 text-[10px] font-black uppercase tracking-wider border border-primary/20">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight mb-4">
                {project.title}
              </h1>

              {/* Author + date */}
              <div className="flex items-center gap-4 flex-wrap">
                <Link href={`/profile/${project.user_id}`} className="flex items-center gap-3 group/author">
                  <div className="relative w-9 h-9 rounded-xl overflow-hidden ring-2 ring-white/5 group-hover/author:ring-primary/50 transition-all">
                    {project.users.avatar_url ? (
                      <Image src={project.users.avatar_url} alt={project.users.full_name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-bold text-sm">
                        {project.users.full_name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white group-hover/author:text-primary transition-colors">{project.users.full_name}</p>
                    {project.users.university && (
                      <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">{project.users.university}</p>
                    )}
                  </div>
                </Link>

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-xs">{new Date(project.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleLike}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm font-bold',
                  isLiked
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    : 'bg-white/5 border-white/5 text-muted-foreground hover:text-white hover:bg-white/10'
                )}
              >
                <Heart className={cn('w-4 h-4', isLiked && 'fill-current')} />
                {likes}
              </button>
              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ── CARROUSEL ── */}
        {allMedia.length > 0 && <Carousel images={allMedia} />}

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Main */}
          <div className="lg:col-span-2 space-y-10">

            {/* Description */}
            <section>
              <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2 uppercase tracking-tight">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                Description du projet
              </h2>
              <div className="text-foreground/70 leading-relaxed text-[15px] whitespace-pre-wrap bg-white/[0.02] border border-white/5 p-6 rounded-2xl">
                {project.description}
              </div>
            </section>

            {/* Journey */}
            {project.journey && (
              <section>
                <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2 uppercase tracking-tight">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  L&apos;aventure du projet
                </h2>
                <div className="text-foreground/70 leading-relaxed text-[15px] whitespace-pre-wrap bg-muted/30 border border-white/5 p-6 rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                  {project.journey}
                </div>
              </section>
            )}

            {/* Resources */}
            {project.resources && project.resources.length > 0 && (
              <section>
                <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2 uppercase tracking-tight">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <ExternalLink className="w-4 h-4 text-blue-400" />
                  </div>
                  Ressources & Documentation
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {project.resources.map((res, i) => (
                    <a
                      key={i}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/30 hover:bg-muted/40 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-xl bg-white/5 group-hover:bg-primary/10 transition-colors flex-shrink-0">
                          <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">{res.name}</p>
                          <p className="text-[10px] text-muted-foreground/70 truncate">{res.url}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/10 group-hover:text-muted-foreground transition-all group-hover:translate-x-0.5 flex-shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Technical details */}
            {project.content && (
              <section>
                <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2 uppercase tracking-tight">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                    <Star className="w-4 h-4 text-amber-400" />
                  </div>
                  Détails techniques
                </h2>
                <div className="text-muted-foreground leading-relaxed text-[15px] bg-white/[0.01] p-6 rounded-2xl border border-white/5">
                  {project.content}
                </div>
              </section>
            )}

            {/* Links */}
            {(project.github_url || project.live_url) && (
              <div className="grid sm:grid-cols-2 gap-4">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-5 rounded-2xl bg-[#0d1117]/60 border border-white/5 hover:border-white/20 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-white/5">
                        <Github className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">Code Source</p>
                        <p className="text-xs text-muted-foreground">GitHub Repository</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-muted-foreground/50 group-hover:text-white transition-colors" />
                  </a>
                )}
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-5 rounded-2xl bg-primary/10 border border-primary/10 hover:border-primary/30 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-primary/20">
                        <Globe className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">Démo Live</p>
                        <p className="text-xs text-muted-foreground">Application déployée</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-blue-400/20 group-hover:text-blue-400 transition-colors" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* CTA */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-700 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
              <h3 className="text-lg font-black mb-1 relative z-10">Ce projet vous inspire ?</h3>
              <p className="text-white/80 text-sm mb-5 relative z-10">Contactez l&apos;auteur pour collaborer.</p>
              <Link
                href={`/messages?user=${project.user_id}`}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white text-primary font-black text-sm hover:scale-105 transition-all shadow-lg relative z-10"
              >
                <MessageSquare className="w-4 h-4" /> Envoyer un message
              </Link>
            </div>

            {/* Stack */}
            {(project.tags?.length > 0 || project.skills?.length > 0) && (
              <div className="p-5 rounded-2xl bg-muted/30 border border-white/5">
                <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                  <TagIcon className="w-3.5 h-3.5" /> Stack technique
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[...(project.tags || []), ...(project.skills || [])].map((tag, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-muted-foreground text-[10px] font-bold">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Link
              href="/feed"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/5 border border-white/5 text-muted-foreground text-sm font-bold hover:bg-white/10 transition-all"
            >
              Plus de projets <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
