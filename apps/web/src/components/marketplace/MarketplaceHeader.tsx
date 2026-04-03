'use client'

import React from 'react'
import Link from 'next/link'
import { ShoppingBag, Package, Plus, Gift } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface MarketplaceHeaderProps {
  stats: {
    total: number
    services: number
    free: number
  }
}

export default function MarketplaceHeader({ stats }: MarketplaceHeaderProps) {
  return (
    <div className="flex flex-col gap-6 mb-10">
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-primary font-black tracking-widest uppercase text-[10px]">
          <div className="p-2 rounded-xl bg-primary/10">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <span>Marketplace Étudiante</span>
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.1]">
          Le Commerce du{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-indigo-600">
            Campus
          </span>
        </h1>
        
        <p className="text-white/40 text-sm sm:text-lg max-w-xl leading-relaxed font-medium">
          La plateforme numéro 1 pour acheter, vendre ou donner des ressources entre étudiants de ta ville.
        </p>

        {/* Stats pills */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Badge variant="glass" className="rounded-2xl py-2 px-4 bg-white/5 border-white/5 text-[10px] font-black uppercase tracking-widest">
            {stats.total} annonces actives
          </Badge>
          <Badge variant="glass" className="rounded-2xl py-2 px-4 text-violet-400 bg-violet-500/5 border-violet-500/10 text-[10px] font-black uppercase tracking-widest">
            {stats.services} services proposés
          </Badge>
          <Badge variant="glass" className="rounded-2xl py-2 px-4 text-emerald-400 bg-emerald-500/5 border-emerald-500/10 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Gift className="w-3.5 h-3.5" /> {stats.free} dons gratuits
          </Badge>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <Link 
          href="/marketplace/manage"
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/5 text-amber-400 font-black text-xs uppercase tracking-widest hover:bg-white/10 hover:text-amber-300 transition-all border border-white/5 group shadow-xl"
        >
          <Package className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span>Ma boutique</span>
        </Link>
        <Link 
          href="/marketplace/new"
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary text-white font-black text-xs uppercase tracking-widest hover:bg-primary/90 hover:scale-[1.02] transition-all shadow-2xl shadow-primary/20 group"
        >
          <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
          <span>Publier</span>
        </Link>
      </div>
    </div>
  )
}
