'use client'

import { ShoppingBag, Clock, User, Heart, Gift, Wrench, Package, MessageCircle, MapPin } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { getOptimizedUrl } from '@/lib/cloudinary'
import { usePostHog } from 'posthog-js/react'
import { useEffect } from 'react'

interface ProductProps {
  product: {
    id: string
    title: string
    description: string | null
    price_fcfa: number
    type: string
    category?: string
    images: string[] | null
    is_free?: boolean
    location?: string | null
    seller_id: string
    created_at: string
  }
  onBuy: (id: string) => void
}

const CATEGORY_EMOJIS: Record<string, string> = {
  'Livre': '📚', 'Meuble': '🪑', 'Électronique': '💻',
  'Vêtement': '👕', 'Nourriture': '🍱', 'Cours': '🎓',
  'Informatique': '⌨️', 'Autre': '📦'
}

export default function ProductCard({ product, onBuy }: ProductProps) {
  const [liked, setLiked] = useState(false)
  const posthog = usePostHog()

  useEffect(() => {
    // Track item view on mount
    posthog.capture('item_viewed', {
      item_id: product.id,
      item_title: product.title,
      item_price: product.price_fcfa,
      item_type: product.type
    })
  }, [product.id, product.title, product.price_fcfa, product.type, posthog])

  const formatPrice = (price: number) => {
    if (price === 0 || product.is_free) return 'GRATUIT'
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
  }

  const getTimeAgo = (date: string) => {
    const now = new Date()
    const diff = now.getTime() - new Date(date).getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours < 1) return 'À l\'instant'
    if (hours < 24) return `Il y a ${hours}h`
    if (days === 1) return 'Hier'
    return `Il y a ${days}j`
  }

  const isService = product.type === 'service'
  const isFree = product.is_free || product.price_fcfa === 0
  const emoji = CATEGORY_EMOJIS[product.category || 'Autre'] || '📦'

  return (
    <div className="group bg-white/[0.02] border border-white/[0.05] rounded-[2rem] overflow-hidden hover:bg-muted/40 hover:border-white/10 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 flex flex-col">
      
      {/* Image / Visual Zone */}
      <div className="relative aspect-[4/3] bg-muted/30 overflow-hidden">
        {product.images && product.images[0] ? (
          <Image
            src={getOptimizedUrl(product.images[0], 'feed')}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className={`w-full h-full flex flex-col items-center justify-center gap-3 ${
            isService ? 'bg-violet-500/5' : 'bg-muted/30'
          }`}>
            <span className="text-4xl">{emoji}</span>
            <span className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
              {product.category || (isService ? 'Service' : 'Produit')}
            </span>
          </div>
        )}
        
        {/* Top badges */}
        <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
          <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-md border ${
            isService 
              ? 'bg-violet-500/20 border-violet-500/30 text-violet-300' 
              : 'bg-black/50 border-white/10 text-foreground/70'
          }`}>
            {isService ? 'Service' : 'Produit'}
          </span>
          {isFree && (
            <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center gap-1">
              <Gift className="w-2.5 h-2.5" /> Don
            </span>
          )}
        </div>

        {/* Bookmark */}
        <button 
          onClick={() => {
            const nextLiked = !liked
            setLiked(nextLiked)
            posthog.capture('item_liked', {
              item_id: product.id,
              item_title: product.title,
              liked: nextLiked
            })
          }}
          className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md border transition-all z-10 ${
            liked 
              ? 'bg-red-500/20 border-red-500/30 text-red-400' 
              : 'bg-black/40 border-white/10 text-muted-foreground hover:text-white hover:border-white/20'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex-1">
          <h3 className="font-bold text-white text-base leading-tight group-hover:text-primary transition-colors line-clamp-1 mb-1.5">
            {product.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {product.description || 'Aucune description disponible.'}
          </p>
        </div>

        {/* Location */}
        {product.location && (
          <div className="flex items-center gap-1.5 text-muted-foreground/70 text-xs mt-3">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{product.location}</span>
          </div>
        )}

        {/* Price + Time */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
          <div className={`font-black text-lg tracking-tight ${
            isFree ? 'text-emerald-400' : 'text-primary'
          }`}>
            {formatPrice(product.price_fcfa)}
          </div>
          <div className="flex items-center gap-1 text-muted-foreground/60 text-xs">
            <Clock className="w-3 h-3" />
            {getTimeAgo(product.created_at)}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex items-center gap-2">
        <Link 
          href={`/marketplace/seller/${product.seller_id}`}
          className="flex items-center gap-2 flex-1 min-w-0 hover:opacity-80 transition-opacity"
        >
          <div className={`w-7 h-7 rounded-full flex items-center justify-center border text-xs ${
            isService ? 'bg-violet-500/10 border-violet-500/20 text-blue-400' : 'bg-primary/10 border-primary/15 text-primary'
          }`}>
            {isService ? <Wrench className="w-3.5 h-3.5" /> : <Package className="w-3.5 h-3.5" />}
          </div>
          <span className="text-xs text-muted-foreground/70 truncate font-medium">Étudiant</span>
        </Link>

        <Link 
          href={`/messages?userId=${product.seller_id}`}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
          title="Contacter le vendeur"
          onClick={e => e.stopPropagation()}
        >
          <MessageCircle className="w-4 h-4" />
        </Link>

        <button 
          onClick={() => {
            onBuy(product.id)
            posthog.capture('item_buy_intent', {
              item_id: product.id,
              item_title: product.title,
              item_price: product.price_fcfa
            })
          }}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all hover:shadow-lg ${
            isFree 
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white hover:shadow-emerald-500/20'
              : 'bg-primary text-white hover:bg-primary/90 hover:shadow-primary/20'
          }`}
        >
          {isFree ? 'Obtenir' : 'Acheter'}
        </button>
      </div>
    </div>
  )
}
