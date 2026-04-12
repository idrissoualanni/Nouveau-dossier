'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Sparkles, Star, Zap, Trophy, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PointEarnedModalProps {
  isOpen: boolean
  onClose: () => void
  amount: number
  description: string
}

export default function PointEarnedModal({ isOpen, onClose, amount, description }: PointEarnedModalProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (isOpen) {
      // Auto-close after 5 seconds to not be intrusive
      const timer = setTimeout(() => {
        onClose()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [isOpen, onClose])

  if (!mounted) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-slate-900/90 backdrop-blur-2xl border-indigo-500/30 overflow-hidden p-0 rounded-[2.5rem] ring-1 ring-white/10 shadow-2xl">
        <div className="relative p-8 flex flex-col items-center text-center">
          {/* Animated Background Elements */}
          <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
             <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-primary/20 blur-[60px] animate-pulse" />
             <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-600/20 blur-[60px]" />
          </div>

          {/* Icon Header */}
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 p-[2px] shadow-2xl shadow-amber-500/20 animate-bounce-slow">
              <div className="w-full h-full rounded-[1.9rem] bg-slate-950 flex items-center justify-center">
                <Trophy className="w-12 h-12 text-amber-500" />
              </div>
            </div>
            {/* Floaties */}
            <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-amber-300 animate-pulse" />
            <Star className="absolute top-1/2 -left-6 w-4 h-4 text-amber-500/50 animate-bounce" />
          </div>

          {/* Content */}
          <div className="space-y-4">
            <div>
              <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase mb-1">
                Waouh ! <span className="text-primary font-sans not-italic tracking-normal">🥳</span>
              </h2>
              <p className="text-indigo-300/60 font-black text-[10px] uppercase tracking-[0.3em]">Nouveaux Points Décrochés</p>
            </div>

            <div className="py-4">
              <span className="text-6xl font-black text-white tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
                +{amount}
              </span>
              <p className="text-white/60 text-sm font-medium mt-2">{description || 'Action récompensée'}</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4 text-left">
               <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-primary" />
               </div>
               <div>
                  <p className="text-xs font-bold text-white">Ta réputation grandit !</p>
                  <p className="text-[10px] text-white/40 leading-tight">Chaque point te rapproche du statut de Légende du Campus.</p>
               </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="mt-8 w-full py-4 rounded-2xl bg-primary text-white font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Continuer l&apos;aventure
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
