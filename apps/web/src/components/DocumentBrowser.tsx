'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Search, FileText, Download, Filter, 
  Loader2, BookOpen, GraduationCap, Clock, Eye
} from 'lucide-react'
import PdfPreview from './PdfPreview'

interface DocumentWithUser {
  id: string
  title: string
  category: string
  description: string | null
  file_url: string
  file_type: string | null
  file_size: number | null
  created_at: string
  user_id: string
  users: {
    full_name: string
    avatar_url: string | null
    university: string | null
  }
}

const CATEGORIES = ['Tous', 'Cours', 'Examen', 'TD', 'Résumé', 'Autre']

export default function DocumentBrowser() {
  const [docs, setDocs] = useState<DocumentWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Tous')
  const [selectedPdf, setSelectedPdf] = useState<{ url: string; title: string } | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchDocs()
  }, [category])

  const fetchDocs = async () => {
    setLoading(true)
    let query = supabase
      .from('user_documents')
      .select('*, users(full_name, avatar_url, university)')
      .eq('is_public', true)
      .order('created_at', { ascending: false })

    if (category !== 'Tous') {
      query = query.eq('category', category)
    }

    const { data, error } = await query
    if (!error && data) {
      setDocs(data as unknown as DocumentWithUser[])
    }
    setLoading(false)
  }

  const filteredDocs = docs.filter(doc => 
    doc.title.toLowerCase().includes(search.toLowerCase()) ||
    doc.description?.toLowerCase().includes(search.toLowerCase()) ||
    doc.users.full_name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-primary/90" />
            Bibliothèque Communautaire
          </h1>
          <p className="text-white/40 text-sm">
            Retrouvez les ressources partagées par les étudiants de tout le campus.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text"
              placeholder="Rechercher un document..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full sm:w-64 pl-11 pr-4 py-3 rounded-2xl bg-white/[0.03] border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <select 
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full sm:w-44 pl-11 pr-10 py-3 rounded-2xl bg-white/[0.03] border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
          <p className="text-white/20 text-xs font-bold uppercase tracking-widest">Récupération des documents...</p>
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="text-center py-32 bg-white/[0.02] border border-white/[0.05] rounded-3xl">
          <FileText className="w-16 h-16 text-white/5 mx-auto mb-4" />
          <p className="text-white/40 font-medium font-bold">Aucun document trouvé</p>
          <p className="text-white/20 text-sm mt-1">Essayez une autre recherche ou catégorie.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs.map((doc) => (
            <div 
              key={doc.id}
              className="group bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.06] hover:border-primary/30 rounded-3xl p-6 transition-all duration-300 relative overflow-hidden"
            >
              {/* Category Badge */}
              <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-blue-400 text-[10px] font-black uppercase tracking-wider">
                {doc.category}
              </div>

              <div className="flex items-start gap-5 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-indigo-600/10 flex items-center justify-center text-primary/90 group-hover:scale-110 transition-transform">
                  <FileText className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-white mb-1 truncate group-hover:text-blue-400 transition-colors">
                    {doc.title}
                  </h3>
                  <div className="flex items-center gap-2 text-white/30 text-[10px] font-bold uppercase tracking-widest">
                    <Clock className="w-3 h-3" />
                    {new Date(doc.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {doc.description && (
                <p className="text-sm text-white/50 line-clamp-2 mb-6 h-10 leading-relaxed">
                  {doc.description}
                </p>
              )}

              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border border-white/10">
                    {doc.users.avatar_url ? (
                      <img src={doc.users.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold text-blue-400">{doc.users.full_name?.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white/90 truncate max-w-[120px]">{doc.users.full_name}</p>
                    <p className="text-[10px] text-white/30 truncate flex items-center gap-1">
                      <GraduationCap className="w-3 h-3" /> {doc.users.university || 'Campus'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setSelectedPdf({ url: doc.file_url, title: doc.title })}
                    className="flex items-center justify-center p-2 rounded-xl bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all"
                    title="Aperçu"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <a 
                    href={doc.file_url.includes('/v1/object/user-documents/') ? doc.file_url.replace('/v1/object/user-documents/', '/v1/object/public/user-documents/') : doc.file_url}
                    target="_blank"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-lg shadow-primary/20"
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPdf && (
        <PdfPreview 
          url={selectedPdf.url}
          title={selectedPdf.title}
          onClose={() => setSelectedPdf(null)}
        />
      )}
    </div>
  )
}

