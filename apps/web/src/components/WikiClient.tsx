'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { BookOpen, Search, Plus, ThumbsUp, ThumbsDown, MessageSquare, Clock, User, ChevronRight, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface WikiArticle {
  id: string
  title: string
  content: string
  category: string
  created_at: string
  updated_at: string
  created_by: string
  votes_count: number
  user_vote?: number
  author?: { full_name: string }
}

const CATEGORIES = ['Général', 'Mathématiques', 'Informatique', 'Physique', 'Économie', 'Droit', 'Médecine']

export default function WikiClient() {
  const [articles, setArticles] = useState<WikiArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isEditing, setIsEditing] = useState(false)
  const [currentArticle, setCurrentArticle] = useState<Partial<WikiArticle> | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setCurrentUserId(user.id)
    })
    
    const delayDebounce = setTimeout(() => {
      fetchArticles()
    }, 500)

    return () => clearTimeout(delayDebounce)
  }, [searchTerm, selectedCategory])

  const fetchArticles = async () => {
    setLoading(true)
    let query = supabase
      .from('wiki_articles')
      .select(`
        *,
        author:created_by(full_name)
      `)
      .order('created_at', { ascending: false })

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory)
    }

    if (searchTerm.length > 2) {
      query = query.textSearch('fts', searchTerm.split(' ').join(' & '), {
        config: 'french',
        type: 'phrase'
      })
    }

    const { data: articlesData, error } = await query

    if (articlesData) {
      // Fetch votes for these articles
      const { data: votesData } = await supabase
        .from('wiki_votes')
        .select('*')
      
      const formatted = articlesData.map(art => {
        const artVotes = votesData?.filter(v => v.article_id === art.id) || []
        const total = artVotes.reduce((acc, v) => acc + v.vote_type, 0)
        const myVote = artVotes.find(v => v.user_id === currentUserId)?.vote_type
        return { ...art, votes_count: total, user_vote: myVote }
      })
      setArticles(formatted)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!currentArticle?.title || !currentArticle?.content || !currentArticle?.category) return
    
    setLoading(true)
    const { error } = await supabase.from('wiki_articles').upsert({
      ...currentArticle,
      created_by: currentUserId,
    })

    if (!error) {
      setIsEditing(false)
      setCurrentArticle(null)
      fetchArticles()
    } else {
      alert(error.message)
      setLoading(false)
    }
  }

  const handleVote = async (articleId: string, type: number) => {
    if (!currentUserId) return
    
    const { error } = await supabase.from('wiki_votes').upsert({
      article_id: articleId,
      user_id: currentUserId,
      vote_type: type
    })

    if (!error) fetchArticles()
  }

  const filteredArticles = articles

  if (loading && articles.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-950 pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-500" />
              Wiki Campus
            </h1>
            <p className="text-white/40 mt-1">La base de connaissances collaborative par et pour les étudiants.</p>
          </div>
          
          <button 
            onClick={() => { setIsEditing(true); setCurrentArticle({ category: 'Général' }) }}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Contribuer
          </button>
        </div>

        {isEditing ? (
          <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-white mb-8">Nouvelle Contribution</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white/40 mb-2">Titre de l'article</label>
                <input 
                  type="text"
                  value={currentArticle?.title || ''}
                  onChange={e => setCurrentArticle({ ...currentArticle, title: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  placeholder="Ex: Guide de survie en L1 Informatique"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-white/40 mb-2">Catégorie</label>
                  <select 
                    value={currentArticle?.category || ''}
                    onChange={e => setCurrentArticle({ ...currentArticle, category: e.target.value })}
                    className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/40 mb-2">Contenu (Markdown supporté)</label>
                <textarea 
                  rows={12}
                  value={currentArticle?.content || ''}
                  onChange={e => setCurrentArticle({ ...currentArticle, content: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                  placeholder="Partagez vos connaissances ici..."
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={handleSave}
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20"
                >
                  Publier l'article
                </button>
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-8 py-4 bg-white/5 text-white/60 rounded-2xl font-bold hover:bg-white/10 transition-all"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Sidebar Filters */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Search className="w-4 h-4 text-blue-500" />
                  Filtrer
                </h3>
                <input 
                  type="text"
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 text-sm rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all mb-6"
                />
                
                <div className="space-y-1">
                  <button 
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full text-left px-4 py-2 rounded-xl text-sm transition-all ${selectedCategory === 'all' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-white/40 hover:text-white/60'}`}
                  >
                    Toutes les catégories
                  </button>
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-4 py-2 rounded-xl text-sm transition-all ${selectedCategory === cat ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-white/40 hover:text-white/60'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Articles List */}
            <div className="lg:col-span-3 space-y-4">
              {filteredArticles.map(article => (
                <div key={article.id} className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 hover:border-white/10 transition-all group">
                  <div className="flex items-start gap-6">
                    {/* Votes Component */}
                    <div className="flex flex-col items-center gap-1 bg-white/[0.03] rounded-2xl p-2 min-w-[3.5rem]">
                      <button 
                        onClick={() => handleVote(article.id, 1)}
                        className={`p-1.5 rounded-lg transition-all ${article.user_vote === 1 ? 'text-blue-500 bg-blue-500/10' : 'text-white/20 hover:text-white/40'}`}
                      >
                        <ThumbsUp className="w-5 h-5" />
                      </button>
                      <span className={`text-sm font-bold ${article.votes_count > 0 ? 'text-blue-400' : article.votes_count < 0 ? 'text-red-400' : 'text-white/40'}`}>
                        {article.votes_count || 0}
                      </span>
                      <button 
                        onClick={() => handleVote(article.id, -1)}
                        className={`p-1.5 rounded-lg transition-all ${article.user_vote === -1 ? 'text-red-500 bg-red-500/10' : 'text-white/20 hover:text-white/40'}`}
                      >
                        <ThumbsDown className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Article Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                          {article.category}
                        </span>
                        <span className="text-[10px] text-white/20 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(article.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{article.title}</h2>
                      <p className="text-white/40 text-sm line-clamp-2 mb-4 leading-relaxed">{article.content}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white/40">
                            <User className="w-3 h-3" />
                          </div>
                          <span className="text-xs text-white/30 font-medium">Par {article.author?.full_name || 'Anonyme'}</span>
                        </div>
                        <button className="flex items-center gap-1 text-xs font-bold text-blue-500 hover:text-blue-400 transition-all">
                          Lire la suite
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredArticles.length === 0 && (
                <div className="text-center py-24 bg-white/[0.01] border border-dashed border-white/5 rounded-[3rem]">
                  <BookOpen className="w-12 h-12 text-white/10 mx-auto mb-4" />
                  <p className="text-white/40 font-medium">Aucun article trouvé dans cette catégorie.</p>
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  )
}
