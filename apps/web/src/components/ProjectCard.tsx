'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { MessageSquare, Handshake, Share2, Loader2, Send } from 'lucide-react'
import HelpRequestModal from './HelpRequestModal'
import { toast } from 'sonner'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { getOptimizedUrl } from '@/lib/cloudinary'
import { Badge } from '@/components/ui/badge'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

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
  
  // Comments state
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [postingComment, setPostingComment] = useState(false)
  const [commentsCount, setCommentsCount] = useState(0)

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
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

      // Fetch comments count
      const { count } = await supabase
        .from('project_comments')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', project.id)
      
      if (count !== null) setCommentsCount(count)
    }
    checkUser()
  }, [project.id])

  const fetchComments = async () => {
    setLoadingComments(true)
    const { data } = await supabase
      .from('project_comments')
      .select(`
        id, content, created_at,
        users (full_name, avatar_url)
      `)
      .eq('project_id', project.id)
      .order('created_at', { ascending: true })
    
    if (data) setComments(data as any)
    setLoadingComments(false)
  }

  const handleToggleComments = () => {
    if (!showComments && comments.length === 0) {
      fetchComments()
    }
    setShowComments(!showComments)
  }

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !currentUserId) return

    setPostingComment(true)
    const { data, error } = await supabase
      .from('project_comments')
      .insert({
        project_id: project.id,
        user_id: currentUserId,
        content: newComment.trim()
      })
      .select(`
        id, content, created_at,
        users (full_name, avatar_url)
      `)
      .single()

    if (!error && data) {
      setComments([...comments, data as any])
      setNewComment('')
      setCommentsCount(c => c + 1)
      
      // Notify author mapping (except if commenting own post)
      if (project.user_id !== currentUserId) {
        await supabase.from('notifications').insert({
          user_id: project.user_id,
          title: 'Nouveau commentaire',
          content: `Quelqu'un a commenté votre projet "${project.title}"`,
          type: 'info'
        })
      }
    } else {
      toast.error("Erreur lors de l'envoi du commentaire.")
    }
    setPostingComment(false)
  }

  const handleLike = async () => {
    if (!currentUserId) return

    // 1. Update UI immediately (optimistic)
    const newLiked = !liked
    const newCount = newLiked ? likesCount + 1 : likesCount - 1
    setLiked(newLiked)
    setLikesCount(newCount)

    // 2. DB in background, rollback on error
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
      // Rollback
      setLiked(!newLiked)
      setLikesCount(liked ? likesCount + 1 : likesCount - 1)
      toast.error("Erreur, réessaie.")
    }
  }

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return "à l'instant"
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `il y a ${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `il y a ${hours}h`
    const days = Math.floor(hours / 24)
    return `il y a ${days}j`
  }

  const isAuthor = currentUserId === project.user_id

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        className="bg-white/[0.03] border border-white/[0.06] hover:border-white/10 rounded-[1.5rem] overflow-hidden transition-all duration-300 group h-full flex flex-col shadow-xl shadow-black/20"
      >
        {/* Media preview */}
        {project.media_urls && project.media_urls.length > 0 && (
          <div className="aspect-video bg-slate-800/50 overflow-hidden relative">
            <img
              src={getOptimizedUrl(project.media_urls[0], 600)}
              alt={project.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
        )}

        <div className="p-4 flex-1 flex flex-col">
          {/* Author info */}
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
                  <p className="text-[10px] text-white/30 uppercase tracking-wider leading-none">{project.users.university}</p>
                )}
              </div>
              <span className="text-[10px] text-white/20 font-medium whitespace-nowrap">{timeAgo(project.created_at)}</span>
            </Link>
          )}

          {/* Title & Description */}
          <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-primary transition-colors line-clamp-1 tracking-tight">
            {project.title}
          </h3>
            <p className="text-[13px] text-white/40 leading-relaxed line-clamp-2 mb-4 flex-1">
              {project.description}
            </p>

          {/* Skills tags */}
          {project.skills && project.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {project.skills.slice(0, 2).map((skill, i) => (
                <Badge 
                  key={i} 
                  variant="glass" 
                  className="px-2 py-0.5 rounded-lg text-[9px] lowercase tracking-wide"
                >
                  {skill}
                </Badge>
              ))}
              {project.skills.length > 2 && (
                <span className="text-[9px] text-white/20 font-bold ml-1 self-center">+{project.skills.length - 2}</span>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-white/5">
            <motion.button
              onClick={handleLike}
              whileTap={{ scale: 1.3 }}
              className={cn(
                "flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300",
                liked ? 'text-rose-400' : 'text-white/30 hover:text-rose-400'
              )}
            >
              <svg className="w-4.5 h-4.5" fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={liked ? 0 : 2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              {likesCount}
            </motion.button>

            <button
               onClick={() => {
                 const url = `${window.location.origin}/projects/${project.id}`;
                 if (navigator.share) {
                   navigator.share({ title: project.title, url }).catch(console.error)
                 } else {
                   navigator.clipboard.writeText(url)
                   toast.success("Lien du projet copié !")
                 }
               }}
               className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-white/30 hover:text-blue-400 transition-all duration-300"
            >
              <Share2 className="w-4 h-4" />
              Partager
            </button>

            <button
              onClick={handleToggleComments}
              className={cn(
                "flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300",
                showComments ? 'text-indigo-400' : 'text-white/30 hover:text-indigo-400'
              )}
            >
              <MessageSquare className="w-4 h-4" />
              {commentsCount > 0 ? commentsCount : 'Commenter'}
            </button>

            {!isAuthor && (
              <button
                onClick={() => setShowHelpModal(true)}
                className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-white/30 hover:text-emerald-400 transition-all duration-300 ml-auto"
              >
                <Handshake className="w-5 h-5 md:w-4 md:h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Comment Section (Expandable) */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-black/20 border-t border-white/5"
            >
              <div className="p-6">
                {loadingComments ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-white/20" />
                  </div>
                ) : (
                  <div className="space-y-4 mb-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {comments.length === 0 ? (
                      <p className="text-center text-xs text-white/30 italic py-2">Soyez le premier à commenter !</p>
                    ) : (
                      comments.map(comment => (
                        <div key={comment.id} className="flex gap-4 group">
                          <Avatar size="sm" className="bg-indigo-500/10 flex-shrink-0">
                            {comment.users.avatar_url && <AvatarImage src={comment.users.avatar_url} />}
                            <AvatarFallback className="text-xs font-bold text-indigo-300">
                              {comment.users.full_name?.charAt(0) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex-1 backdrop-blur-sm">
                            <div className="flex justify-between items-baseline mb-1">
                              <span className="font-bold text-sm text-white/90">{comment.users.full_name}</span>
                              <span className="text-[10px] font-medium text-white/20">
                                 {new Date(comment.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm text-white/60 leading-relaxed">{comment.content}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {currentUserId ? (
                  <form onSubmit={handlePostComment} className="flex gap-2 relative mt-4">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Ta pensée sur ce projet..."
                      className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-sm text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/[0.05] transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!newComment.trim() || postingComment}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary transition-all shadow-lg shadow-primary/20"
                    >
                      {postingComment ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                  </form>
                ) : (
                  <div className="text-center text-[10px] font-black uppercase tracking-widest text-white/20 mt-4 p-4 bg-white/[0.02] rounded-2xl border border-dashed border-white/5">
                    Connectez-vous pour parler du projet
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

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

