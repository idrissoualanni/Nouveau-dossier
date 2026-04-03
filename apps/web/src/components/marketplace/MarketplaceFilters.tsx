'use client'

import React from 'react'
import { 
  Search, Grid3X3, Wrench, BookOpen, Cpu, Shirt, Coffee, Armchair 
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  { id: 'all', label: 'Tout', icon: Grid3X3 },
  { id: 'service', label: 'Services', icon: Wrench },
  { id: 'Livre', label: 'Livres', icon: BookOpen },
  { id: 'Électronique', label: 'Électronique', icon: Cpu },
  { id: 'Vêtement', label: 'Vêtements', icon: Shirt },
  { id: 'Nourriture', label: 'Nourriture', icon: Coffee },
  { id: 'Meuble', label: 'Meubles', icon: Armchair },
]

interface MarketplaceFiltersProps {
  searchTerm: string
  onSearchChange: (val: string) => void
  activeFilter: string
  onFilterChange: (id: string) => void
  products: any[]
  stats: any
}

export default function MarketplaceFilters({ 
  searchTerm, 
  onSearchChange, 
  activeFilter, 
  onFilterChange,
  products,
  stats
}: MarketplaceFiltersProps) {
  return (
    <div className="space-y-6 mb-8">
      {/* Search Bar */}
      <div className="relative group">
        <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-colors" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Recherche un livre, un service, un meuble..."
          className="w-full pl-16 pr-8 py-5 rounded-3xl bg-white/[0.03] border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all shadow-2xl"
        />
        {searchTerm && (
          <button 
            onClick={() => onSearchChange('')}
            className="absolute right-6 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest bg-white/5 py-1 px-3 rounded-lg"
          >
            Effacer
          </button>
        )}
      </div>

      {/* Category Filters */}
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide py-2">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon
          const isActive = activeFilter === cat.id
          return (
            <button
              key={cat.id}
              onClick={() => onFilterChange(cat.id)}
              className={cn(
                "flex items-center gap-3 px-6 py-3.5 rounded-2xl border text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all relative group shadow-lg",
                isActive
                  ? 'text-primary'
                  : 'bg-white/[0.02] border-white/5 text-white/30 hover:bg-white/[0.05] hover:text-white/60'
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeMarketplaceFilter"
                  className="absolute inset-0 bg-primary/10 border border-primary/50 rounded-2xl shadow-lg shadow-primary/10" 
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon className={cn("w-4 h-4 relative z-10 transition-transform group-hover:scale-110", isActive && "text-primary")} />
              <span className="relative z-10">{cat.label}</span>
              {cat.id !== 'all' && (
                <span className={cn(
                  "text-[10px] opacity-40 relative z-10 font-bold", 
                  isActive && "opacity-100"
                )}>
                  {
                    cat.id === 'free' ? stats.free :
                    cat.id === 'service' ? stats.services :
                    products.filter((p: any) => p.category === cat.id).length
                  }
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
