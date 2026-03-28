'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { MessageSquare, Handshake, Share2, Loader2, Send } from 'lucide-react'
import HelpRequestModal from './HelpRequestModal'
import { toast } from 'sonner'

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

  const supabase = createClient()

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

    if (liked) {
      await supabase.from('project_likes').delete().eq('project_id', project.id).eq('user_id', currentUserId)
      await supabase.from('projects').update({ likes_count: likesCount - 1 }).eq('id', project.id)
      
      // Decrement reputation
      await supabase.rpc('increment_reputation', { user_id: project.user_id, amount: -5 })
      
      setLikesCount((prev) => prev - 1)
      setLiked(false)
    } else {
      await supabase.from('project_likes').insert({ project_id: project.id, user_id: currentUserId })
      await supabase.from('projects').update({ likes_count: likesCount + 1 }).eq('id', project.id)
      
      // Increment reputation
      await supabase.rpc('increment_reputation', { user_id: project.user_id, amount: 5 })
      
      setLikesCount((prev) => prev + 1)
      setLiked(true)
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
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-white/10 transition-all duration-300 group h-full flex flex-col">
        {/* Media preview */}
        {project.media_urls && project.media_urls.length > 0 && (
          <div className="aspect-video bg-slate-800/50 overflow-hidden">
            <img
              src={project.media_urls[0]}
              alt={project.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col">
          {/* Author info */}
          {showAuthor && project.users && (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-sm shadow-primary/20">
                {project.users.full_name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white/80 line-clamp-1">{project.users.full_name}</p>
                {project.users.university && (
                  <p className="text-[10px] text-white/30 uppercase tracking-wider">{project.users.university}</p>
                )}
              </div>
              <span className="text-[10px] text-white/20 font-medium">{timeAgo(project.created_at)}</span>
            </div>
          )}

          {/* Title & Description */}
          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary transition-colors line-clamp-1">
            {project.title}
          </h3>
          {project.description && (
            <p className="text-sm text-white/40 leading-relaxed line-clamp-2 mb-4 flex-1">
              {project.description}
            </p>
          )}

          {/* Skills tags */}
          {project.skills && project.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-5">
              {project.skills.slice(0, 3).map((skill, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-lg bg-primary/10 text-primary/80 text-[10px] font-bold uppercase tracking-wider border border-primary/10"
                >
                  {skill}
                </span>
              ))}
              {project.skills.length > 3 && (
                <span className="text-[10px] text-white/20 font-bold ml-1">+{project.skills.length - 3}</span>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4 border-t border-white/5">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${
                liked ? 'text-rose-400' : 'text-white/30 hover:text-rose-400'
              }`}
            >
              <svg className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={liked ? 0 : 2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              {likesCount}
            </button>

            <button
               onClick={() => {
                 navigator.clipboard.writeText(`${window.location.origin}/projects/${project.id}`)
                 alert("Lien du projet copié !")
               }}
               className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 hover:text-blue-400 transition-all duration-300"
            >
              <Share2 className="w-4 h-4" />
              Partager
            </button>

            <button
              onClick={handleToggleComments}
              className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${
                showComments ? 'text-indigo-400' : 'text-white/30 hover:text-indigo-400'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              {commentsCount > 0 ? commentsCount : 'Commenter'}
            </button>

            {!isAuthor && (
              <button
                onClick={() => setShowHelpModal(true)}
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 hover:text-emerald-400 transition-all duration-300"
              >
                <Handshake className="w-4 h-4" /> Entraide
              </button>
            )}
          </div>
        </div>

        {/* Comment Section (Expandable) */}
        {showComments && (
          <div className="mt-6 pt-6 border-t border-white/5 animate-fade-in-up">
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
                    <div key={comment.id} className="flex gap-3 group">
                      <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex-shrink-0 flex justify-center items-center text-xs font-bold text-indigo-300 overflow-hidden">
                        {comment.users.avatar_url ? (
                            <img src={comment.users.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                        ) : (
                            comment.users.full_name?.charAt(0) || 'U'
                        )}
                      </div>
                      <div className="bg-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex-1">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="font-bold text-sm text-white/90">{comment.users.full_name}</span>
                          <span className="text-[10px] text-white/30">
                             {new Date(comment.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-white/60">{comment.content}</p>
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
                  placeholder="Écrire un commentaire..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || postingComment}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-500/10 text-indigo-400 rounded-lg hover:bg-indigo-500/20 disabled:opacity-50 disabled:hover:bg-indigo-500/10 transition-colors"
                >
                  {postingComment ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
            ) : (
              <div className="text-center text-xs text-white/40 mt-4 p-3 bg-white/5 rounded-xl border border-white/5">
                Connectez-vous pour participer à la discussion.
              </div>
            )}
          </div>
        )}

      </div>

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

