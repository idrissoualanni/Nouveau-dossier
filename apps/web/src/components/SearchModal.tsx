'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { algoliasearch } from 'algoliasearch'
import { Search, Loader2, X, FileText, User, Building } from 'lucide-react'
import { usePostHog } from 'posthog-js/react'

// Initialize Algolia Client
const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || ''
const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY || ''
const client = (appId && searchKey) ? algoliasearch(appId, searchKey) : null

export default function SearchModal({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean
  onClose: () => void 
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const posthog = usePostHog()

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    } else {
      setQuery('')
      setResults([])
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const fetchSearch = async () => {
      setLoading(true)
      try {
        if (!client) {
          console.warn('Algolia Search n\'est pas configuré.')
          setResults([])
          return
        }

        // Recherche multi-index dans l'index unique 'campus'
        const searchResults = await client.search({
          requests: [
            { indexName: 'campus', query }
          ]
        })
        
        // On récupère les hits du premier (et seul) résultat
        let hits = (searchResults.results[0] as any)?.hits || []
        
        // Custom ranking for Campus Connect Visibility Strategy
        // Sort by reputation_points (users) or engagement metrics (projects, clubs)
        hits = hits.sort((a: any, b: any) => {
          const scoreA = a.reputation_points || a.likes_count || a.members_count || 0
          const scoreB = b.reputation_points || b.likes_count || b.members_count || 0
          return scoreB - scoreA
        })

        // Track search event
        posthog.capture('search_performed', {
          query: query,
          results_count: hits.length
        })
        
        setResults(hits)
      } catch (error) {
        console.error("Erreur de recherche Algolia :", error)
        // Fallback silencieux si l'index n'existe pas encore
      } finally {
        setLoading(false)
      }
    }

    const debounceId = setTimeout(fetchSearch, 300)
    return () => clearTimeout(debounceId)
  }, [query])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal / Command Palette */}
      <div className="relative w-full max-w-2xl bg-background/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        
        {/* Search Input */}
        <div className="flex items-center px-4 py-4 border-b border-white/5 bg-white/[0.02]">
          <Search className="w-5 h-5 text-blue-400 mr-3 hidden sm:block" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher des projets, clubs, étudiants..."
            className="flex-1 bg-transparent border-none outline-none text-white text-lg placeholder-white/30"
          />
          {loading && <Loader2 className="w-5 h-5 text-blue-400 animate-spin ml-3" />}
          <button 
            onClick={onClose}
            className="ml-3 p-2 bg-white/5 hover:bg-white/10 rounded-xl text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
          {!query.trim() ? (
            <div className="p-8 text-center text-muted-foreground/70 text-sm">
              Commencez à taper pour lancer la recherche...
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground font-medium">Aucun résultat trouvé pour "{query}"</p>
              <p className="text-muted-foreground/70 text-xs mt-2">Vérifiez l'orthographe ou essayez un autre mot.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((hit: any) => {
                // Déterminer le type et l'ID réel
                const type = hit.type || 'project'
                const realId = hit.objectID.split('-').slice(1).join('-') || hit.objectID
                
                // Configurer l'icône et le lien
                let Icon = FileText
                let href = `/projects/${realId}`
                let typeLabel = 'Projet'
                let typeColor = 'text-blue-400'
                let bgColor = 'bg-blue-500/10'
                let borderColor = 'border-indigo-500/20'

                if (type === 'club') {
                  Icon = Building
                  href = `/clubs/${realId}`
                  typeLabel = 'Club'
                  typeColor = 'text-emerald-400'
                  bgColor = 'bg-emerald-500/10'
                  borderColor = 'border-emerald-500/20'
                } else if (type === 'user') {
                  Icon = User
                  href = `/profile/${realId}`
                  typeLabel = 'Étudiant'
                  typeColor = 'text-amber-400'
                  bgColor = 'bg-amber-500/10'
                  borderColor = 'border-amber-500/20'
                }

                return (
                  <button
                    key={hit.objectID}
                    onClick={() => {
                      // Track click
                      posthog.capture('search_result_clicked', {
                        query: query,
                        result_type: type,
                        result_id: realId,
                        result_title: hit.title || hit.name
                      })
                      onClose()
                      router.push(href)
                    }}
                    className="w-full flex items-center text-left p-3 hover:bg-white/5 rounded-xl transition-colors group"
                  >
                    <div className={`w-10 h-10 ${bgColor} rounded-lg border ${borderColor} flex items-center justify-center ${typeColor} mr-4 group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h4 className="text-white font-bold text-sm truncate">{hit.title || hit.name}</h4>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${bgColor} ${typeColor} border ${borderColor}`}>
                          {typeLabel}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-[11px] line-clamp-1">{hit.description || hit.university || 'Aucune description'}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="px-4 py-3 bg-white/[0.01] border-t border-white/5 flex items-center justify-between text-[10px] text-muted-foreground/70 uppercase tracking-widest font-bold">
          <div className="flex items-center gap-2">
            <span>Navigation Rapide</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Recherche Optimisée</span>
          </div>
        </div>

      </div>
    </div>
  )
}
