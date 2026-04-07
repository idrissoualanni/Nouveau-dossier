'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import ProjectCard from '@/components/ProjectCard'
import { ProjectCardSkeleton } from '@/components/ui/card-skeleton'
import { Clock, Flame, Inbox, Plus, Users } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Project {
  id: string
  title: string
  description: string
  skills: string[]
  media_urls: string[]
  likes_count: number
  created_at: string
  user_id: string
  users: {
    full_name: string
    avatar_url: string | null
    university: string | null
  }
}

// Module-level singleton — created once, never re-created on re-renders
const supabase = createClient()

export default function FeedClient() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'recent' | 'popular' | 'following'>('recent')

  useEffect(() => {
    fetchProjects()
  }, [filter])

  const fetchProjects = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()

    let query = supabase
      .from('projects')
      .select('*, users(full_name, avatar_url, university)')

    if (filter === 'following' && user) {
      const { data: follows } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id)

      const ids = follows?.map(f => f.following_id) || []

      if (ids.length > 0) {
        query = query.in('user_id', ids)
      } else {
        setProjects([])
        setLoading(false)
        return
      }
    }

    if (filter === 'popular') {
      query = query.order('likes_count', { ascending: false })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data } = await query.limit(20)
    setProjects((data as unknown as Project[]) || [])
    setLoading(false)
  }

  return (
    <div className="min-h-screen pt-4 pb-6 px-3 sm:px-4 md:px-6">
      <div className="max-w-[1600px] mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Feed des projets</h1>
            <p className="text-xs sm:text-sm text-muted-foreground/70 mt-1">Découvre ce que créent les étudiants</p>
          </div>

          {/* Filters - scrollable on mobile */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
            {[
              { key: 'recent', label: 'Récents', icon: <Clock className="w-3 h-3" /> },
              { key: 'popular', label: 'Populaires', icon: <Flame className="w-3 h-3" /> },
              { key: 'following', label: 'Réseau', icon: <Users className="w-3 h-3" /> },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key as any)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                  filter === f.key
                    ? 'bg-primary/15 text-primary border border-primary/20 shadow-lg shadow-primary/5'
                    : 'bg-white/5 text-muted-foreground hover:text-muted-foreground border border-white/5'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {f.icon}
                  {f.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Projects grid — AnimatePresence wraps loading/loaded states for smooth cross-fade */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6"
            >
              {[1, 2, 3, 4, 5].map((i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </motion.div>
          ) : projects.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-center py-20"
            >
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground/50">
                  <Inbox className="w-10 h-10" />
                </div>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Aucun projet pour le moment</h2>
              <p className="text-muted-foreground mb-6">Sois le premier à publier un projet !</p>
              <a
                href="/projects/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-bold hover:from-primary/90 hover:to-indigo-500 shadow-xl shadow-primary/25 transition-all hover:-translate-y-0.5"
              >
                <Plus className="w-5 h-5" /> Publier mon premier projet
              </a>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 lg:gap-6"
            >
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
