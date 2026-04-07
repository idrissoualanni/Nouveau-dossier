'use client'

import React, { useState } from 'react'
import { 
  FileText, Plus, Download, Trash2, X, Loader2, BookOpen, Clock, 
  Sparkles, FileCode, FileArchive, Search, Layout
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { UserDocument } from '@/hooks/use-profile'
import { cn } from '@/lib/utils'

interface ProfileDocumentsProps {
  documents: UserDocument[]
  isOwner: boolean
  onUpload: (data: any) => Promise<boolean>
  onDelete: (id: string, url: string) => Promise<void>
  isUploading: boolean
}

const getFileIcon = (type: string | null) => {
  if (!type) return FileText
  if (type.includes('pdf')) return FileText
  if (type.includes('zip') || type.includes('archive')) return FileArchive
  if (type.includes('code') || type.includes('script')) return FileCode
  return FileText
}

export default function ProfileDocuments({
  documents,
  isOwner,
  onUpload,
  onDelete,
  isUploading
}: ProfileDocumentsProps) {
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Cours')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)

  const handleUpload = async () => {
    if (!file || !title) return
    const success = await onUpload({ title, category, description, file, isPublic: true })
    if (success) {
      setShowModal(false)
      setTitle('')
      setDescription('')
      setFile(null)
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-4 animate-slide-up">
        <div>
           <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Bibliothèque</h2>
              <Badge variant="glass" className="bg-white/5 text-muted-foreground/50 border-white/5 rounded-lg text-[10px] font-black tracking-widest">
                {documents.length} FICHIER{documents.length > 1 ? 'S' : ''}
              </Badge>
           </div>
           <p className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.3em]">Coffre-fort académique & partages</p>
        </div>
        
        {isOwner && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/5 text-primary-400 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] transition-all border border-white/10 shadow-xl shadow-primary/5"
          >
            <Plus className="w-4 h-4" /> Publier une ressource
          </button>
        )}
      </div>

      {documents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc, index) => {
            const Icon = getFileIcon(doc.file_type)
            return (
              <div 
                key={doc.id} 
                className="group relative p-6 rounded-[2.8rem] bg-white/[0.02] border border-white/5 hover:border-primary/20 hover:bg-muted/40 transition-all flex flex-col justify-between shadow-2xl overflow-hidden hover:-translate-y-1 animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Decorative Background Blur */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="relative z-10 mb-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-muted/40 backdrop-blur-2xl border border-white/10 flex items-center justify-center text-primary-400 shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <Badge variant="glass" className="rounded-xl text-[9px] font-black uppercase tracking-widest bg-white/5 text-muted-foreground/70 border-white/5">
                         {doc.category}
                       </Badge>
                       <span className="text-[9px] font-black text-white/10 uppercase tracking-widest italic group-hover:text-primary/40 transition-colors">
                         ID-{doc.id.slice(0, 5)}
                       </span>
                    </div>
                  </div>
                  <h3 className="font-black text-white text-lg tracking-tight group-hover:text-primary-400 transition-colors mb-3 line-clamp-1">{doc.title}</h3>
                  <p className="text-muted-foreground/70 text-xs leading-relaxed font-medium line-clamp-2">
                    {doc.description || "Aucune description technique pour ce document."}
                  </p>
                </div>
                
                <div className="relative z-10 flex items-center justify-between pt-5 border-t border-white/5">
                  <div className="flex items-center gap-2 group/time">
                    <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground/50 group-hover/time:text-primary/40 transition-colors">
                       <Clock className="w-3 h-3" />
                    </div>
                    <span className="text-muted-foreground/50 text-[9px] font-black uppercase tracking-widest">
                       Le {new Date(doc.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOwner && (
                      <button 
                        onClick={() => onDelete(doc.id, doc.file_url)}
                        className="p-3 rounded-xl text-muted-foreground/50 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20 active:scale-90"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <a 
                      href={doc.file_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 text-white/80 hover:text-white hover:bg-white/10 transition-all border border-white/10 text-[9px] font-black uppercase tracking-widest hover:scale-105 active:scale-95"
                    >
                      <Download className="w-4 h-4 text-primary" /> Download
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="py-24 flex flex-col items-center justify-center text-center px-4 rounded-[4rem] border border-dashed border-white/10 bg-white/[0.01] relative overflow-hidden group animate-blur-in">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(59,130,246,0.05),transparent)] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10">
            <div className="w-24 h-24 rounded-[3rem] bg-muted/30 border border-white/5 flex items-center justify-center mb-8 mx-auto shadow-2xl transition-transform group-hover:scale-110">
              <BookOpen className="w-10 h-10 text-white/10" />
            </div>
            <h4 className="text-muted-foreground text-sm font-black uppercase tracking-[0.4em] mb-2">Bibliothèque Vide</h4>
            <p className="text-white/10 text-xs font-bold uppercase tracking-widest leading-relaxed max-w-[240px] mx-auto italic">
              Commencez à archiver vos ressources pour bâtir votre héritage académique.
            </p>
          </div>
        </div>
      )}

      {/* Upload Modal (Premium Redesign) */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <div 
             onClick={() => setShowModal(false)}
             className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-blur-in"
          />
          
          <div 
             className="bg-background border border-white/10 rounded-[3.5rem] w-full max-w-xl shadow-2xl relative overflow-hidden z-10 flex flex-col max-h-[90vh] animate-slide-up"
          >
            {/* Modal Background Decor */}
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            
            <div className="flex items-center justify-between px-10 py-8 border-b border-white/5 shrink-0">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xl shadow-primary/5">
                    <Layout className="w-6 h-6" />
                 </div>
                 <div>
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">Nouvelle Ressource</h2>
                    <p className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.3em]">Publication de données publiques</p>
                 </div>
              </div>
              <button 
                onClick={() => setShowModal(false)} 
                className="p-3 text-muted-foreground/50 hover:text-white transition-all bg-white/5 rounded-2xl border border-white/5 active:scale-90"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar flex-1 text-white">
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.3em] px-2 italic">
                   <Sparkles className="w-3.5 h-3.5 text-primary" /> Nom de l'archive
                </label>
                <input 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Ex: Architecture logicielle - TP final"
                  className="w-full bg-muted/30 border border-white/10 rounded-3xl px-8 py-5 text-white placeholder:text-white/10 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.3em] px-2">Catégorie technique</label>
                  <select 
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-muted/30 border border-white/10 rounded-3xl px-8 py-5 text-white focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold appearance-none cursor-pointer"
                  >
                    <option value="Cours">Cours Magistral</option>
                    <option value="TD/TP">Travaux Pratiques</option>
                    <option value="Examen">Examen / QCM</option>
                    <option value="Projet">Projet Étudiant</option>
                    <option value="Autre">Ressource Diverse</option>
                  </select>
                </div>
                
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.3em] px-2">Visibilité</label>
                  <div className="w-full bg-white/[0.01] border border-white/5 rounded-3xl px-8 py-5 flex items-center justify-between">
                     <span className="text-xs font-bold text-muted-foreground">Public (Campus)</span>
                     <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.3em] px-2">Note descriptive (Meta-data)</label>
                <textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-muted/30 border border-white/10 rounded-[2rem] px-8 py-5 text-white placeholder:text-white/10 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all resize-none text-sm font-medium leading-relaxed"
                  placeholder="Détails sur le contenu, pré-requis ou contexte..."
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.3em] px-2">Fichier source</label>
                <div 
                  onClick={() => document.getElementById('profile-file-upload')?.click()}
                  className="w-full py-12 border-2 border-dashed border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white/[0.02] hover:border-primary/40 focus-within:border-primary/40 transition-all group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="w-16 h-16 rounded-2xl bg-muted/30 backdrop-blur-2xl border border-white/10 flex items-center justify-center text-white/10 group-hover:text-primary group-hover:scale-110 group-hover:rotate-3 transition-all shadow-2xl">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="text-center space-y-1">
                     <span className="block text-xs text-muted-foreground font-black uppercase tracking-widest group-hover:text-white transition-colors">
                        {file ? file.name : "Sélectionner un fichier"}
                     </span>
                     <span className="block text-[9px] text-muted-foreground/50 font-bold uppercase tracking-widest">PDF, ZIP, DOCX, IMG (MAX 50MB)</span>
                  </div>
                </div>
                <input 
                  id="profile-file-upload"
                  type="file" 
                  className="hidden" 
                  onChange={e => setFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>

            <div className="p-10 bg-white/[0.01] backdrop-blur-xl border-t border-white/5 shrink-0">
              <button 
                onClick={handleUpload}
                disabled={isUploading || !title || !file}
                className="w-full py-5 rounded-[2rem] bg-gradient-to-r from-primary via-indigo-600 to-violet-600 text-white text-xs font-black uppercase tracking-[0.3em] transition-all disabled:opacity-20 flex items-center justify-center gap-3 shadow-2xl shadow-primary/20 relative overflow-hidden group/btn hover:scale-[1.01] active:scale-[0.99]"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500 opacity-20" />
                {isUploading ? <><Loader2 className="w-5 h-5 animate-spin" /> Transfert en cours...</> : (
                   <>
                      Publier dans Connect 
                      <Sparkles className="w-4 h-4 text-amber-300" />
                   </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
