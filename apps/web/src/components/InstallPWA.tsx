'use client'

import { useState, useEffect } from 'react'
import { Download, X, Smartphone } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from './ui/button'

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      // Only show after 5 seconds to not annoy the user immediately
      const timer = setTimeout(() => setIsVisible(true), 5000)
      return () => clearTimeout(timer)
    }

    window.addEventListener('beforeinstallprompt', handler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    
    if (outcome === 'accepted') {
      setIsVisible(false)
    }
    setDeferredPrompt(null)
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:w-80 z-50"
        >
          <div className="bg-[#0f172a]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 shadow-2xl shadow-primary/20">
            <button 
              onClick={() => setIsVisible(false)}
              className="absolute top-3 right-3 text-white/20 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center shrink-0 border border-primary/20">
                <Smartphone className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white uppercase tracking-tight">Installer l'App</h4>
                <p className="text-xs text-white/40 leading-relaxed font-medium">
                  Ajoute Campus Connect à ton écran d'accueil pour une expérience fluide.
                </p>
              </div>
            </div>

            <Button 
              onClick={handleInstall}
              className="w-full rounded-2xl bg-primary hover:bg-primary/90 text-white font-black uppercase text-[10px] tracking-[0.1em] h-11"
            >
              <Download className="w-4 h-4 mr-2" /> Installer maintenant
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
