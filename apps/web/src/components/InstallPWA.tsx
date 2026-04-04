'use client'

import { useState, useEffect } from 'react'
import { Download, X, Smartphone, Share, PlusSquare } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from './ui/button'

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    // Already installed as standalone → do nothing
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone
    ) {
      return
    }

    const ua = window.navigator.userAgent
    const isiOS = /iphone|ipad/i.test(ua)
    setIsIOS(isiOS)

    // Android / Chrome: check if event was captured before React hydrated
    const early = (window as any).__pwaInstallEvent
    if (early) {
      setDeferredPrompt(early)
      setIsVisible(true)
    }

    // Also listen for future events (in case React hydrated fast enough to catch it)
    const handler = (e: any) => {
      e.preventDefault()
      ;(window as any).__pwaInstallEvent = e
      setDeferredPrompt(e)
      setIsVisible(true)
    }
    window.addEventListener('beforeinstallprompt', handler)

    // iOS: show manual instructions after 4 s
    let iosTimer: ReturnType<typeof setTimeout> | null = null
    if (isiOS) {
      iosTimer = setTimeout(() => setIsVisible(true), 4000)
    }

    const onInstalled = () => {
      setIsVisible(false)
      setDeferredPrompt(null)
      ;(window as any).__pwaInstallEvent = null
    }
    window.addEventListener('appinstalled', onInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', onInstalled)
      if (iosTimer) clearTimeout(iosTimer)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setIsVisible(false)
    setDeferredPrompt(null)
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:w-96 z-[100]"
        >
          <div className="bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl shadow-primary/30 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/20 blur-3xl rounded-full" />

            <button
              onClick={() => setIsVisible(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center shrink-0 border border-primary/20 shadow-inner">
                <Smartphone className="w-7 h-7 text-primary" />
              </div>
              <div className="space-y-1 pr-6">
                <h4 className="text-base font-black text-white uppercase tracking-tight">
                  Installer Campus Connect
                </h4>
                <p className="text-xs text-white/50 leading-relaxed font-medium">
                  {isIOS
                    ? "Accédez à l'application plus rapidement depuis votre écran d'accueil."
                    : 'Profitez d\'une expérience fluide et rapide avec notre application.'}
                </p>
              </div>
            </div>

            {isIOS ? (
              <div className="space-y-4">
                <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-3">
                  <p className="text-xs text-white/80 flex items-center gap-2">
                    <span className="w-6 h-6 flex items-center justify-center bg-white/10 rounded-full font-bold">1</span>
                    Appuyez sur <Share className="w-4 h-4 text-blue-400 inline" /> "Partager"
                  </p>
                  <p className="text-xs text-white/80 flex items-center gap-2">
                    <span className="w-6 h-6 flex items-center justify-center bg-white/10 rounded-full font-bold">2</span>
                    Sélectionnez <PlusSquare className="w-4 h-4 text-white inline" /> "Sur l'écran d'accueil"
                  </p>
                </div>
                <Button
                  onClick={() => setIsVisible(false)}
                  className="w-full rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold uppercase text-xs h-12"
                >
                  J'ai compris
                </Button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Button
                  onClick={handleInstall}
                  disabled={!deferredPrompt}
                  className="flex-1 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black uppercase text-[11px] tracking-widest h-12 shadow-lg shadow-primary/20"
                >
                  <Download className="w-4 h-4 mr-2" /> Installer
                </Button>
                <Button
                  onClick={() => setIsVisible(false)}
                  variant="outline"
                  className="rounded-2xl border-white/10 hover:bg-white/5 text-white/70 font-bold uppercase text-[11px] h-12"
                >
                  Plus tard
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
