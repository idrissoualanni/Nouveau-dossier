'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import ProductCard from '../ProductCard'

function ProductCardSkeleton() {
  return (
    <div className="bg-white/[0.02] border border-white/[0.05] rounded-[2rem] overflow-hidden flex flex-col animate-pulse">
      {/* Image zone */}
      <div className="aspect-[4/3] bg-white/5" />
      {/* Content */}
      <div className="p-5 flex flex-col flex-1 space-y-3">
        <div className="h-4 bg-white/10 rounded-lg w-3/4" />
        <div className="h-3 bg-white/5 rounded-lg w-full" />
        <div className="h-3 bg-white/5 rounded-lg w-5/6" />
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
          <div className="h-6 bg-white/10 rounded-lg w-24" />
          <div className="h-3 bg-white/5 rounded w-16" />
        </div>
      </div>
      {/* Footer */}
      <div className="px-5 pb-5 flex items-center gap-2">
        <div className="flex-1 h-7 bg-white/5 rounded-full" />
        <div className="w-9 h-9 bg-white/5 rounded-xl" />
        <div className="w-20 h-9 bg-primary/10 rounded-xl" />
      </div>
    </div>
  )
}

interface Product {
  id: string
  title: string
  description: string | null
  price_fcfa: number
  type: string
  category: string
  images: string[] | null
  is_free: boolean
  location: string | null
  seller_id: string
  status: string
  created_at: string
}

interface MarketplaceGridProps {
  products: Product[]
  loading: boolean
  searchTerm: string
  onBuy: (product: Product) => void
}

export default function MarketplaceGrid({ 
  products, 
  loading, 
  searchTerm,
  onBuy 
}: MarketplaceGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-40 px-6 text-center border-2 border-dashed border-white/5 rounded-[3.5rem] bg-white/[0.01]">
        <div className="w-24 h-24 rounded-[2.5rem] bg-white/[0.02] flex items-center justify-center mb-8 ring-8 ring-white/[0.01]">
          <ShoppingBag className="w-12 h-12 text-white/5" />
        </div>
        <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Aucun article trouvé</h3>
        <p className="text-muted-foreground/50 max-w-sm mb-10 leading-relaxed font-medium italic">
          {searchTerm 
            ? `Aucun résultat pour "${searchTerm}". Essaie d'autres mots-clés.`
            : 'Sois le premier à publier une annonce pour la communauté !'
          }
        </p>
        <Link 
          href="/marketplace/new"
          className="px-10 py-4 rounded-2xl bg-primary text-white font-black text-xs uppercase tracking-widest hover:bg-primary/90 hover:scale-105 transition-all shadow-2xl shadow-primary/20"
        >
          Publier une annonce
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2 mb-6">
        <p className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.2em]">
          {products.length} résultat{products.length > 1 ? 's' : ''}
          {searchTerm ? ` pour "${searchTerm}"` : ''}
        </p>
      </div>
      
      <AnimatePresence mode="popLayout">
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {products.map((p, index) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ 
                duration: 0.4, 
                delay: index * 0.05,
                ease: [0.23, 1, 0.32, 1]
              }}
            >
              <ProductCard product={p} onBuy={() => onBuy(p)} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
