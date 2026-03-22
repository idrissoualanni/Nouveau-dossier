'use client'

import { ShoppingBag, Tag, Clock, User, Heart } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'

interface ProductProps {
  product: {
    id: string
    title: string
    description: string | null
    price_fcfa: number
    type: string
    images: string[] | null
    seller_name?: string
    created_at: string
  }
  onBuy: (id: string) => void
}

export default function ProductCard({ product, onBuy }: ProductProps) {
  const [liked, setLiked] = useState(false)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
  }

  const getTimeAgo = (date: string) => {
    const now = new Date()
    const diff = now.getTime() - new Date(date).getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days === 0) return "Aujourd'hui"
    if (days === 1) return "Hier"
    return `Il y a ${days} j`
  }

  return (
    <div className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden hover:bg-white/[0.05] transition-all duration-300">
      {/* Image Wrap */}
      <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
        {product.images && product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white/10 gap-2">
            <ShoppingBag className="w-12 h-12" />
            <span className="text-xs font-medium uppercase tracking-wider">Pas d'image</span>
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider border border-white/10">
            {product.type === 'service' ? 'Service' : 'Produit'}
          </span>
        </div>

        {/* Favorite */}
        <button 
          onClick={() => setLiked(!liked)}
          className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md border transition-all ${
            liked 
              ? 'bg-red-500/20 border-red-500/30 text-red-500' 
              : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3 className="font-bold text-white text-lg leading-tight group-hover:text-blue-400 transition-colors line-clamp-1">
            {product.title}
          </h3>
        </div>

        <p className="text-sm text-white/40 line-clamp-2 mb-4 h-10">
          {product.description || "Aucune description détaillée disponible."}
        </p>

        <div className="flex items-center justify-between mb-5">
          <div className="text-blue-400 font-black text-xl tracking-tight">
            {formatPrice(product.price_fcfa)}
          </div>
          <div className="flex items-center gap-1.5 text-white/30 text-xs">
            <Clock className="w-3 h-3" />
            {getTimeAgo(product.created_at)}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-white/5">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
              <User className="w-4 h-4" />
            </div>
            <span className="text-xs text-white/60 truncate italic">
              Student Seller
            </span>
          </div>
          <button 
            onClick={() => onBuy(product.id)}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/10"
          >
            Acheter
          </button>
        </div>
      </div>
    </div>
  )
}
