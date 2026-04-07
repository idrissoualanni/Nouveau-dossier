'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { MessageSquare, Handshake, Share2, Loader2, Send, X } from 'lucide-react'
import HelpRequestModal from './HelpRequestModal'
import { toast } from 'sonner'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { getOptimizedUrl } from '@/lib/cloudinary'
import { Badge } from '@/components/ui/badge'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

interface Project {
  id: string
  title: string
  description: string
  skills: string[]
  media_urls: string[]
  likes_count: number
  created_at: string
  user_id: string
  users?: {
    full_name: string
    avatar_url: string | null
    university: string | null
  }
}

interface Comment {
  id: string
  content: string
  created_at: string
  user_id: string
  users: {
    full_name: string
    avatar_url: string | null
  }
}

export default function ProjectCard({ project, showAuthor = true }: { project: Project; showAuthor?: boolean }) {
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(project.likes_count || 0)

  // Comments sheet state — isolated per card, opens as overlay
  const [showCommentSheet, setShowCommentSheet] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [postingComment, setPostingComment] = useState(false)
  const [commentsCount, setCommentsCount] = useState(0)
  const [commentsFetched, setCommentsFetched] = useState(false)

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    const checkUser = async () => {
      // Auth + comments count in parallel — no waterfall
      const [{ data: { user } }, { count }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('project_comments').select('*', { count: 'exact', head: true }).eq('project_id', project.id),
      ])

      if (count !== null) setCommentsCount(count)

      if (user) {
        setCurrentUserId(user.id)
        const { data } = await supabase
          .from('project_likes')
          .select('id')
          .eq('project_id', project.id)
          .eq('user_id', user.id)
          .maybeSingle()
        if (data) setLiked(true)
      }
    }
    checkUser()
  }, [project.id])

  const fetchComments = async () => {
    if (commentsFetched) return
    setLoadingComments(true)
    const { data } = await supabase
      .from('project_comments')
      .select(`id, content, created_at, user_id, users (full_name, avatar_url)`)
      .eq('project_id', project.id)
      .order('created_at', { ascending: true })

    if (data) {
      setComments(data as any)
      setCommentsFetched(true)
    }
    setLoadingComments(false)
  }

  const handleOpenComments = () => {
    setShowCommentSheet(true)
    fetchComments()
  }

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !currentUserId) return

    setPostingComment(true)
    const { data, error } = await supabase
      .from('project_comments')
      .insert({ project_id: project.id, user_id: currentUserId, content: newComment.trim() })
      .select(`id, content, created_at, user_id, users (full_name, avatar_url)`)
      .single()

    if (!error && data) {
      setComments(prev => [...prev, data as any])
      setNewComment('')
      setCommentsCount(c => c + 1)

      if (project.user_id !== currentUserId) {
        await supabase.from('notifications').insert({
          user_id: project.user_id,
          title: 'Nouveau commentaire',
          content: `Quelqu'un a commenté votre projet "${project.title}"`,
          type: 'info',
        })
      }
    } else {
      toast.error("Erreur lors de l'envoi du commentaire.")
    }
    setPostingComment(false)
  }

  const handleLike = async () => {
    if (!currentUserId) return
    const newLiked = !liked
    const newCount = newLiked ? likesCount + 1 : likesCount - 1
    setLiked(newLiked)
    setLikesCount(newCount)

    try {
      if (newLiked) {
        await supabase.from('project_likes').insert({ project_id: project.id, user_id: currentUserId })
        await supabase.from('projects').update({ likes_count: newCount }).eq('id', project.id)
        await supabase.rpc('increment_reputation', { user_id: project.user_id, amount: 5 })
      } else {
        await supabase.from('project_likes').delete().eq('project_id', project.id).eq('user_id', currentUserId)
        await supabase.from('projects').update({ likes_count: newCount }).eq('id', project.id)
        await supabase.rpc('increment_reputation', { user_id: project.user_id, amount: -5 })
      }
    } catch {
      setLiked(!newLiked)
      setLikesCount(liked ? likesCount + 1 : likesCount - 1)
      toast.error('Erreur, réessaie.')
    }
  }

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return "à l'instant"
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `il y a ${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `il y a ${hours}h`
    return `il y a ${Math.floor(hours / 24)}j`
  }

  const isAuthor = currentUserId === project.user_id

  return (
    <>
      {/* ── CARD — taille fixe, ne grandit jamais ── */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        className="bg-muted/30 border border-border hover:border-white/10 rounded-[1.5rem] overflow-hidden transition-all duration-300 group h-full flex flex-col shadow-xl shadow-black/20"
      >
        {/* Media preview — cliquable vers la page détail */}
        {project.media_urls && project.media_urls.length > 0 && (
          <Link href={`/projects/${project.id}`} className="block aspect-video bg-muted/50 overflow-hidden relative">
            <img
              src={getOptimizedUrl(project.media_urls[0], 600)}
              alt={project.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            {project.media_urls.length > 1 && (
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/60 text-white text-[10px] font-bold backdrop-blur-sm">
                +{project.media_urls.length - 1} photos
              </span>
            )}
          </Link>
        )}

        <div className="p-4 flex-1 flex flex-col">
          {/* Author */}
          {showAuthor && project.users && (
            <Link href={`/profile/${project.user_id}`} className="flex items-center gap-3 mb-4 group/author">
              <Avatar size="sm" className="ring-2 ring-transparent group-hover/author:ring-primary/50 transition-all shadow-sm shadow-primary/20">
                {project.users.avatar_url && <AvatarImage src={project.users.avatar_url} />}
                <AvatarFallback className="bg-gradient-to-br from-primary to-indigo-600 text-[10px] font-bold text-white">
                  {project.users.full_name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white/80 line-clamp-1 group-hover/author:text-primary transition-colors leading-none mb-0.5">{project.users.full_name}</p>
                {project.users.university && (
                  <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider leading-none">{project.users.university}</p>
                )}
              </div>
              <span className="text-[10px] text-muted-foreground/50 font-medium whitespace-nowrap">{timeAgo(project.created_at)}</span>
            </Link>
          )}

          {/* Title & Description */}
          <Link href={`/projects/${project.id}`} className="block mb-1.5">
            <h3 className="text-base font-bold text-white group-hover:text-primary transition-colors line-clamp-1 tracking-tight">
              {project.title}
            </h3>
          </Link>
          <p className="text-[13px] text-muted-foreground leading-relaxed line-clamp-2 mb-4 flex-1">
            {project.description}
          </p>

          {/* Skills */}
          {project.skills && project.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {project.skills.slice(0, 2).map((skill, i) => (
                <Badge key={i} variant="glass" className="px-2 py-0.5 rounded-lg text-[9px] lowercase tracking-wide">
                  {skill}
                </Badge>
              ))}
              {project.skills.length > 2 && (
                <span className="text-[9px] text-muted-foreground/50 font-bold ml-1 self-center">+{project.skills.length - 2}</span>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-white/5">
            <motion.button
              onClick={handleLike}
              whileTap={{ scale: 1.3 }}
              className={cn(
                'flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300',
                liked ? 'text-rose-400' : 'text-muted-foreground/70 hover:text-rose-400'
              )}
            >
              <svg className="w-4.5 h-4.5" fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={liked ? 0 : 2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              {likesCount}
            </motion.button>

            <button
              onClick={() => {
                const url = `${window.location.origin}/projects/${project.id}`
                if (navigator.share) {
                  navigator.share({ title: project.title, url }).catch(console.error)
                } else {
                  navigator.clipboard.writeText(url)
                  toast.success('Lien du projet copié !')
                }
              }}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70 hover:text-blue-400 transition-all duration-300"
            >
              <Share2 className="w-4 h-4" />
              Partager
            </button>

            {/* Commentaires — ouvre un Sheet, n'affecte PAS le layout de la grille */}
            <button
              onClick={handleOpenComments}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70 hover:text-blue-400 transition-all duration-300"
            >
              <MessageSquare className="w-4 h-4" />
              {commentsCount > 0 ? commentsCount : 'Commenter'}
            </button>

            {!isAuthor && (
              <button
                onClick={() => setShowHelpModal(true)}
                className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70 hover:text-emerald-400 transition-all duration-300 ml-auto"
                aria-label="Demander de l'aide"
              >
                <Handshake className="w-5 h-5 md:w-4 md:h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── COMMENT SHEET — superposé, indépendant du layout ── */}
      <Sheet open={showCommentSheet} onOpenChange={setShowCommentSheet}>
        <SheetContent side="right" className="w-full sm:w-[420px] flex flex-col gap-0 p-0 bg-[#0a0f1a] border-l border-border">
          <SheetHeader className="px-5 pt-5 pb-4 border-b border-border flex-shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <SheetTitle className="text-sm font-black text-white line-clamp-1">{project.title}</SheetTitle>
                <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                  {commentsCount} commentaire{commentsCount !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </SheetHeader>

          {/* Comments list */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scrollbar-hide">
            {loadingComments ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground/50" />
              </div>
            ) : comments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="w-8 h-8 text-white/10 mb-3" />
                <p className="text-sm text-muted-foreground/70">Aucun commentaire pour l&apos;instant</p>
                <p className="text-xs text-muted-foreground/50 mt-1">Sois le premier à réagir !</p>
              </div>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <Link href={`/profile/${comment.user_id}`} className="flex-shrink-0 mt-0.5">
                    <Avatar size="sm" className="hover:ring-2 hover:ring-primary/40 transition-all">
                      {comment.users.avatar_url && <AvatarImage src={comment.users.avatar_url} />}
                      <AvatarFallback className="bg-blue-500/10 text-blue-300 text-xs font-bold">
                        {comment.users.full_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="bg-muted/40 border border-border rounded-2xl rounded-tl-sm px-4 py-3 flex-1">
                    <div className="flex justify-between items-baseline mb-1.5">
                      <Link href={`/profile/${comment.user_id}`} className="font-bold text-xs text-white/80 hover:text-primary transition-colors">
                        {comment.users.full_name}
                      </Link>
                      <span className="text-[10px] text-muted-foreground/50">{timeAgo(comment.created_at)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="flex-shrink-0 px-5 pb-5 pt-3 border-t border-border">
            {currentUserId ? (
              <form onSubmit={handlePostComment} className="relative flex items-center gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Ton avis sur ce projet..."
                  className="w-full bg-muted/40 border border-border rounded-xl px-4 py-3 pr-12 text-sm text-foreground placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || postingComment}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-lg shadow-primary/20"
                  aria-label="Envoyer"
                >
                  {postingComment ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                </button>
              </form>
            ) : (
              <p className="text-center text-xs text-muted-foreground/60 py-2">
                <Link href="/login" className="text-primary hover:underline">Connecte-toi</Link> pour commenter
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {showHelpModal && (
        <HelpRequestModal
          projectId={project.id}
          projectTitle={project.title}
          authorId={project.user_id}
          onClose={() => setShowHelpModal(false)}
        />
      )}
    </>
  )
}
