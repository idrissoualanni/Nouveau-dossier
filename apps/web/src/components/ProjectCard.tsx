'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'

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

export default function ProjectCard({ project, showAuthor = true }: { project: Project; showAuthor?: boolean }) {
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(project.likes_count || 0)
  const supabase = createClient()

  useEffect(() => {
    const checkLike = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from('project_likes')
          .select('id')
          .eq('project_id', project.id)
          .eq('user_id', user.id)
          .single()
        if (data) setLiked(true)
      }
    }
    checkLike()
  }, [project.id])

  const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (liked) {
      await supabase.from('project_likes').delete().eq('project_id', project.id).eq('user_id', user.id)
      await supabase.from('projects').update({ likes_count: likesCount - 1 }).eq('id', project.id)
      setLikesCount((c) => c - 1)
      setLiked(false)
    } else {
      await supabase.from('project_likes').insert({ project_id: project.id, user_id: user.id })
      await supabase.from('projects').update({ likes_count: likesCount + 1 }).eq('id', project.id)
      setLikesCount((c) => c + 1)
      setLiked(true)
    }
  }

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return 'à l\'instant'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `il y a ${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `il y a ${hours}h`
    const days = Math.floor(hours / 24)
    return `il y a ${days}j`
  }

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-white/10 transition-all duration-300 group">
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

      <div className="p-5">
        {/* Author info */}
        {showAuthor && project.users && (
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
              {project.users.full_name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-white/80">{project.users.full_name}</p>
              {project.users.university && (
                <p className="text-xs text-white/30">{project.users.university}</p>
              )}
            </div>
            <span className="ml-auto text-xs text-white/20">{timeAgo(project.created_at)}</span>
          </div>
        )}

        {/* Title & Description */}
        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-300 transition-colors">
          {project.title}
        </h3>
        {project.description && (
          <p className="text-sm text-white/40 leading-relaxed line-clamp-3 mb-3">
            {project.description}
          </p>
        )}

        {/* Skills tags */}
        {project.skills && project.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.skills.map((skill, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-300/70 text-xs font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-3 border-t border-white/5">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm transition-all duration-200 ${
              liked ? 'text-rose-400' : 'text-white/30 hover:text-rose-400'
            }`}
          >
            <svg className="w-5 h-5" fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={liked ? 0 : 1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            {likesCount}
          </button>

          <Link
            href={`/messages?user=${project.user_id}`}
            className="flex items-center gap-1.5 text-sm text-white/30 hover:text-blue-400 transition-all duration-200"
          >
            <span>💬</span> Discuter
          </Link>

          <Link
            href={`/projects/${project.id}`}
            className="flex items-center gap-1.5 text-sm text-white/30 hover:text-emerald-400 transition-all duration-200"
          >
            <span>🤝</span> Demander de l&apos;aide
          </Link>
        </div>
      </div>
    </div>
  )
}
