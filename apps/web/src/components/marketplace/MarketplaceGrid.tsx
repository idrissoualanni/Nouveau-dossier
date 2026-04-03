'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Loader2, Plus } from 'lucide-react'
import Link from 'next/link'
import ProductCard from '../ProductCard'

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
      <div className="flex flex-col items-center justify-center py-40 gap-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-white/20 font-black uppercase tracking-[0.3em] animate-pulse">Chargement du campus...</p>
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
        <p className="text-white/20 max-w-sm mb-10 leading-relaxed font-medium italic">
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
        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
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
