'use client'

import { useState, useEffect } from 'react'
import { X, Loader2, Download, Printer } from 'lucide-react'

interface PdfPreviewProps {
  url: string
  title: string
  onClose: () => void
}

export default function PdfPreview({ url, title, onClose }: PdfPreviewProps) {
  const [loading, setLoading] = useState(true)

  return (
    <div className="fixed inset-0 z-[120] bg-background/90 backdrop-blur-xl flex flex-col pt-16">
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col bg-slate-900 rounded-t-[2.5rem] border-x border-t border-white/10 overflow-hidden shadow-2xl animate-fade-in-up">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-white/40 transition-all">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-sm font-bold text-white truncate max-w-xs md:max-w-md">{title}</h2>
          </div>
          
          <div className="flex items-center gap-2">
            <a 
              href={url} 
              download 
              className="p-2.5 rounded-xl bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-all"
              title="Télécharger"
            >
              <Download className="w-5 h-5" />
            </a>
            <button 
              onClick={() => window.print()} 
              className="p-2.5 rounded-xl bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-all hidden sm:block"
              title="Imprimer"
            >
              <Printer className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PDF Viewer using iframe (Simple & Free) */}
        <div className="flex-1 relative bg-slate-800/20">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
            </div>
          )}
          <iframe 
            src={`https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`}
            className="w-full h-full border-none"
            onLoad={() => setLoading(false)}
          />
        </div>

      </div>
    </div>
  )
}

