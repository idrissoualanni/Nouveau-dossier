'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Calendar, 
  User, 
  Tag as TagIcon, 
  ExternalLink, 
  Github, 
  Globe, 
  MessageSquare, 
  Heart, 
  Share2, 
  ChevronLeft, 
  Loader2, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Star
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'

interface Project {
  id: string
  title: string
  description: string
  content: string | null
  tags: string[]
  github_url: string | null
  live_url: string | null
  banner_url: string | null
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
    if (!projectId || projectId === 'undefined') {
      setLoading(false)
      return
    }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('projects')
      .select('*, users(full_name, avatar_url, university)')
      .eq('id', projectId)
      .single()
    
    if (data) {
      setProject(data as Project)
      
      // Fetch likes count
      const { count } = await supabase
        .from('project_likes')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', projectId)
      
      setLikes(count || 0)

      if (user) {
        const { data: likeData } = await supabase
          .from('project_likes')
          .select('id')
          .eq('project_id', projectId)
          .eq('user_id', user.id)
          .maybeSingle()
        setIsLiked(!!likeData)
      }
    }
    setLoading(false)
  }

  const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Connecte-toi pour liker ce projet !")
      return
    }

    if (isLiked) {
      const { error } = await supabase
        .from('project_likes')
        .delete()
        .eq('project_id', projectId)
        .eq('user_id', user.id)
      
      if (!error) {
        setIsLiked(false)
        setLikes(prev => prev - 1)
      }
    } else {
      const { error } = await supabase
        .from('project_likes')
        .insert({ project_id: projectId, user_id: user.id })
      
      if (!error) {
        setIsLiked(true)
        setLikes(prev => prev + 1)
        toast.success("Projet liké !")
      }
    }
  }

  const handleShare = () => {
    if (!project) return;
    if (navigator.share) {
      navigator.share({ title: project.title, url: window.location.href }).catch(console.error)
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success("Lien copié !")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-white mb-4">Projet introuvable</h1>
        <Link href="/feed" className="text-blue-400 hover:underline">Retour au fil d&apos;actualité</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation */}
        <Link href="/feed" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-8 group">
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Retour au flux</span>
        </Link>

        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden bg-white/[0.03] border border-white/5 mb-12 group/hero shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-indigo-600/5 opacity-50" />
          
          {/* Banner Image */}
          <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-gradient-to-r from-slate-900 to-indigo-950">
            {project.banner_url ? (
              <Image 
                src={project.banner_url} 
                alt={project.title} 
                fill 
                className="object-cover opacity-80 group-hover/hero:scale-105 transition-transform duration-700" 
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <Zap className="w-32 h-32 text-indigo-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          </div>

          <div className="relative p-8 -mt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex-1">
                <div className="flex gap-2 mb-4">
                  {project.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-primary/20 text-blue-300 text-[10px] font-black uppercase tracking-wider border border-primary/20 backdrop-blur-md">
                      {tag}
                    </span>
                  ))}
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-white mb-4 tracking-tight drop-shadow-xl">{project.title}</h1>
                
                <div className="flex items-center gap-4">
                  <Link href={`/profile/${project.user_id}`} className="group/author flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden ring-2 ring-white/5 group-hover/author:ring-primary/50 transition-all shadow-lg">
                      {project.users.avatar_url ? (
                        <Image src={project.users.avatar_url} alt={project.users.full_name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-bold">
                          {project.users.full_name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white group-hover/author:text-primary transition-colors">{project.users.full_name}</p>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest leading-tight">{project.users.university}</p>
                    </div>
                  </Link>
                  
                  <div className="h-4 w-px bg-white/10" />
                  
                  <div className="flex items-center gap-1.5 text-white/40">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">Publié le {new Date(project.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl border transition-all ${
                    isLiked 
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                    : 'bg-white/5 border-white/5 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                  <span className="font-bold">{likes}</span>
                </button>
                <button 
                  onClick={handleShare}
                  className="p-3 rounded-2xl bg-white/5 border border-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            <section className="prose prose-invert max-w-none">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                Description du projet
              </h2>
              <div className="text-white/70 leading-relaxed text-lg whitespace-pre-wrap bg-white/[0.02] border border-white/5 p-8 rounded-3xl">
                {project.description}
              </div>
            </section>

            {project.journey && (
              <section className="prose prose-invert max-w-none">
                <h2 className="text-xl font-bold font-black text-white mb-6 flex items-center gap-3 uppercase tracking-tighter">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  L&apos;Aventure du Projet
                </h2>
                <div className="text-white/70 leading-relaxed text-lg whitespace-pre-wrap bg-white/[0.03] border border-white/5 p-8 rounded-3xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
                  {project.journey}
                </div>
                <p className="text-[10px] text-white/20 mt-4 italic font-medium uppercase tracking-widest">Parcours détaillé du créateur</p>
              </section>
            )}

            {project.resources && project.resources.length > 0 && (
              <section className="prose prose-invert max-w-none">
                <h2 className="text-xl font-bold font-black text-white mb-6 flex items-center gap-3 uppercase tracking-tighter">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  </div>
                  Ressources & Documentation
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {project.resources.map((res, i) => (
                    <a 
                      key={i} 
                      href={res.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/30 hover:bg-white/[0.04] transition-all group shadow-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 rounded-xl bg-white/5 group-hover:bg-primary/10 transition-colors">
                          <ExternalLink className="w-5 h-5 text-white/40 group-hover:text-primary transition-colors" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">{res.name}</p>
                          <p className="text-[10px] text-white/30 truncate max-w-[150px]">{res.url}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/10 group-hover:text-white transition-all group-hover:translate-x-0.5" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            {project.content && (
              <section className="prose prose-invert max-w-none">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                  <Star className="w-6 h-6 text-amber-400" />
                  Détails techniques
                </h2>
                <div className="text-white/60 leading-relaxed bg-white/[0.01] p-8 rounded-3xl border border-white/5">
                  {project.content}
                </div>
              </section>
            )}

            {/* Links section */}
            <div className="grid sm:grid-cols-2 gap-4">
              {project.github_url && (
                <a 
                  href={project.github_url} 
                  target="_blank" 
                  className="flex items-center justify-between p-6 rounded-3xl bg-[#0d1117]/50 border border-white/5 hover:border-white/20 transition-all group shadow-xl"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-white/5">
                      <Github className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Code Source</p>
                      <p className="text-xs text-white/40">GitHub Repository</p>
                    </div>
                  </div>
                  <ExternalLink className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
                </a>
              )}
              {project.live_url && (
                <a 
                  href={project.live_url} 
                  target="_blank" 
                  className="flex items-center justify-between p-6 rounded-3xl bg-primary/10 border border-primary/10 hover:border-primary/30 transition-all group shadow-xl"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-primary/20">
                      <Globe className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Démo Live</p>
                      <p className="text-xs text-white/40">Application déployée</p>
                    </div>
                  </div>
                  <ExternalLink className="w-5 h-5 text-blue-400/20 group-hover:text-blue-400 transition-colors" />
                </a>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Call to action */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <h3 className="text-xl font-black mb-2 relative z-10">Ce projet vous inspire ?</h3>
              <p className="text-white/80 text-sm mb-6 relative z-10">Contactez l&apos;auteur pour collaborer ou poser vos questions.</p>
              <Link 
                href={`/messages?user=${project.user_id}`}
                className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl bg-white text-primary font-black text-sm hover:scale-105 transition-all shadow-lg relative z-10"
              >
                <MessageSquare className="w-4 h-4" /> Envoyer un message
              </Link>
            </div>

            {/* Technologies */}
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <TagIcon className="w-4 h-4 text-primary" /> Stack technique
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.tags.map(tag => (
                  <span key={tag} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white/60 text-[10px] font-bold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            
            <Link 
              href="/feed"
              className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl bg-white/5 border border-white/5 text-white/60 text-sm font-bold hover:bg-white/10 transition-all"
            >
              Plus de projets <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
