'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import ProjectCard from '@/components/ProjectCard'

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

export default function FeedClient() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('recent')
  const supabase = createClient()

  useEffect(() => {
    fetchProjects()
  }, [filter])

  const fetchProjects = async () => {
    setLoading(true)
    let query = supabase
      .from('projects')
      .select('*, users(full_name, avatar_url, university)')

    if (filter === 'recent') {
      query = query.order('created_at', { ascending: false })
    } else if (filter === 'popular') {
      query = query.order('likes_count', { ascending: false })
    }

    const { data } = await query.limit(20)
    setProjects((data as unknown as Project[]) || [])
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950/30 to-slate-950 pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Feed des projets</h1>
            <p className="text-sm text-white/30 mt-1">Découvre ce que créent les étudiants</p>
          </div>

          {/* Filters */}
          <div className="flex gap-2">
            {[
              { key: 'recent', label: '🕐 Récents' },
              { key: 'popular', label: '🔥 Populaires' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  filter === f.key
                    ? 'bg-blue-600/15 text-blue-300 border border-blue-500/20'
                    : 'bg-white/5 text-white/40 hover:text-white/60 border border-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 animate-pulse">
                <div className="h-40 bg-white/5 rounded-xl mb-4" />
                <div className="h-4 bg-white/5 rounded w-3/4 mb-2" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-5xl mb-4 block">📭</span>
            <h2 className="text-xl font-semibold text-white mb-2">Aucun projet pour le moment</h2>
            <p className="text-white/40 mb-6">Sois le premier à publier un projet !</p>
            <a
              href="/projects/new"
              className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-600/25 transition-all"
            >
              ➕ Publier mon premier projet
            </a>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
