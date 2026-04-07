'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Search, FileText, Download, Filter, 
  Loader2, BookOpen, GraduationCap, Clock, Eye,
  ChevronDown
} from 'lucide-react'
import PdfPreview from './PdfPreview'
import { motion, AnimatePresence } from 'framer-motion'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
        <div className="max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight flex items-center gap-4"
          >
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 shadow-lg shadow-primary/5">
              <BookOpen className="w-8 h-8 md:w-10 md:h-10 text-primary" />
            </div>
            Bibliothèque
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-sm md:text-base max-w-md font-medium"
          >
            Accédez aux ressources académiques partagées par la communauté Campus Connect.
          </motion.p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-80 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-all duration-300" />
            <input 
              type="text"
              placeholder="Chercher un cours, un TD..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-2xl bg-muted/30 border border-white/5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-muted/50 transition-all placeholder:text-white/10"
            />
          </div>
        </div>
      </div>

      {/* Category Tabs (Marketplace Style) */}
      <div className="flex flex-wrap items-center gap-2 mb-10 overflow-x-auto pb-4 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              "relative px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-500 whitespace-nowrap",
              category === cat 
                ? "text-white" 
                : "text-muted-foreground/70 hover:text-muted-foreground bg-white/[0.02] border border-white/5"
            )}
          >
            {category === cat && (
              <motion.div
                layoutId="activeCategoryDocs"
                className="absolute inset-0 bg-primary rounded-xl shadow-lg shadow-primary/20"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10">{cat}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-6 bg-white/[0.02] rounded-[3rem] border border-dashed border-white/5">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
            <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
          </div>
          <p className="text-muted-foreground/50 text-[10px] font-black uppercase tracking-[0.2em]">Synchronisation de la bibliothèque...</p>
        </div>
      ) : filteredDocs.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-32 bg-white/[0.02] border border-white/[0.05] rounded-[3rem] flex flex-col items-center"
        >
          <div className="w-20 h-20 rounded-full bg-muted/30 flex items-center justify-center mb-6">
            <FileText className="w-10 h-10 text-white/10" />
          </div>
          <p className="text-muted-foreground font-black text-xl mb-2">Aucun document trouvé</p>
          <p className="text-muted-foreground/50 text-sm max-w-xs">Essayez d'ajuster vos filtres ou de lancer une nouvelle recherche.</p>
        </motion.div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredDocs.map((doc) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={doc.id}
                className="group bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 rounded-[2rem] p-7 transition-all duration-500 relative overflow-hidden flex flex-col shadow-xl shadow-black/10"
              >
                {/* Category Badge */}
                <div className="flex justify-between items-start mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-indigo-600/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500 shadow-inner">
                    <FileText className="w-8 h-8" />
                  </div>
                  <Badge variant="glass" className="text-[10px] font-black uppercase tracking-widest px-3 py-1">
                    {doc.category}
                  </Badge>
                </div>

                <div className="mb-6 flex-1">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors duration-300 leading-tight">
                    {doc.title}
                  </h3>
                  <div className="flex items-center gap-2 text-muted-foreground/50 text-[10px] font-black uppercase tracking-[0.1em]">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(doc.created_at).toLocaleDateString()}
                  </div>
                </div>

                {doc.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-8 leading-relaxed font-medium">
                    {doc.description}
                  </p>
                )}

                <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto">
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" className="ring-2 ring-transparent group-hover:ring-primary/30 transition-all duration-500">
                      {doc.users.avatar_url && <AvatarImage src={doc.users.avatar_url} />}
                      <AvatarFallback className="text-[10px] font-black bg-white/5 text-muted-foreground">
                        {doc.users.full_name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white/80 truncate max-w-[100px] leading-none mb-1">{doc.users.full_name}</p>
                      <p className="text-[10px] text-muted-foreground/50 truncate flex items-center gap-1 font-bold uppercase tracking-tighter">
                        <GraduationCap className="w-3 h-3" /> {doc.users.university || 'Campus'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setSelectedPdf({ url: doc.file_url, title: doc.title })}
                      className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 text-muted-foreground/50 hover:text-white hover:bg-white/10 transition-all duration-300"
                      title="Aperçu"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <a 
                      href={doc.file_url.includes('/v1/object/user-documents/') ? doc.file_url.replace('/v1/object/user-documents/', '/v1/object/public/user-documents/') : doc.file_url}
                      target="_blank"
                      className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-primary/30"
                    >
                      <Download className="w-4 h-4" />
                      Ouvrir
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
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

