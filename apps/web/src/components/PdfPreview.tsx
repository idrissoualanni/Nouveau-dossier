'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Loader2, Download, Printer } from 'lucide-react'

interface PdfPreviewProps {
  url: string
  title: string
  onClose: () => void
}

declare global {
  interface Window {
    pdfjsLib: any
  }
}

export default function PdfPreview({ url, title, onClose }: PdfPreviewProps) {
  const [loading, setLoading] = useState(true)
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState(1)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const loadPdf = async () => {
      if (!window.pdfjsLib) return
      
      setLoading(true)
      const loadingTask = window.pdfjsLib.getDocument(url)
      const pdf = await loadingTask.promise
      setNumPages(pdf.numPages)
      renderPage(pdf, pageNumber)
      setLoading(false)
    }

    const renderPage = async (pdf: any, num: number) => {
      const page = await pdf.getPage(num)
      const viewport = page.getViewport({ scale: 1.5 })
      const canvas = canvasRef.current
      if (!canvas) return
      
      const context = canvas.getContext('2d')
      canvas.height = viewport.height
      canvas.width = viewport.width

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      }
      await page.render(renderContext).promise
    }

    loadPdf()
  }, [url, pageNumber])

  return (
    <div className="fixed inset-0 z-[120] bg-background/90 backdrop-blur-xl flex flex-col pt-6">
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col bg-muted/30 rounded-t-[2.5rem] border-x border-t border-white/10 overflow-hidden shadow-2xl animate-fade-in-up">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-muted-foreground transition-all">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-sm font-bold text-white truncate max-w-xs md:max-w-md">{title}</h2>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Pagination */}
            <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-1.5 border border-white/5">
               <button 
                 disabled={pageNumber <= 1}
                 onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                 className="text-muted-foreground hover:text-white disabled:opacity-20 transition-all"
               >
                 Précédent
               </button>
               <span className="text-xs font-bold text-blue-400">{pageNumber} / {numPages || '?'}</span>
               <button 
                 disabled={pageNumber >= numPages}
                 onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
                 className="text-muted-foreground hover:text-white disabled:opacity-20 transition-all"
               >
                 Suivant
               </button>
            </div>

            <div className="h-4 w-px bg-white/10 mx-2" />

            <div className="flex items-center gap-2">
              <a 
                href={url} 
                download 
                className="p-2.5 rounded-xl bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
                title="Télécharger"
              >
                <Download className="w-5 h-5" />
              </a>
              <button 
                onClick={() => window.print()} 
                className="p-2.5 rounded-xl bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all hidden sm:block"
                title="Imprimer"
              >
                <Printer className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* PDF Viewer - native canvas */}
        <div className="flex-1 overflow-auto bg-muted/50/20 p-8 flex justify-center custom-scrollbar">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-muted/30">
              <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
            </div>
          )}
          <canvas ref={canvasRef} className="shadow-2xl rounded-sm max-w-full h-auto" />
        </div>

      </div>
    </div>
  )
}

