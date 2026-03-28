'use client'

import { ShoppingBag, Clock, User, Heart } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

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
    <Card className="group bg-white/[0.02] border-white/[0.05] rounded-[2rem] overflow-hidden hover:bg-white/[0.04] transition-all duration-300 shadow-2xl border-white/5">
      <CardHeader className="p-0 border-none relative">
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
          
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge variant="secondary" className="bg-black/60 backdrop-blur-md text-white border-white/10 uppercase text-[9px]">
              {product.type === 'service' ? 'Service' : 'Produit'}
            </Badge>
          </div>

          <button 
            onClick={() => setLiked(!liked)}
            className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md border transition-all z-10 ${
              liked 
                ? 'bg-red-500/20 border-red-500/30 text-red-500' 
                : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3 className="font-bold text-white text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">
            {product.title}
          </h3>
        </div>

        <p className="text-sm text-white/40 line-clamp-2 mb-4 h-10">
          {product.description || "Aucune description détaillée disponible."}
        </p>

        <div className="flex items-center justify-between">
          <div className="text-primary font-black text-xl tracking-tight">
            {formatPrice(product.price_fcfa)}
          </div>
          <div className="flex items-center gap-1.5 text-white/30 text-xs font-medium">
            <Clock className="w-3 h-3" />
            {getTimeAgo(product.created_at)}
          </div>
        </div>
      </CardContent>

      <CardFooter className="px-5 py-4 border-t border-white/5 flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm shadow-primary/5">
            <User className="w-4 h-4" />
          </div>
          <span className="text-xs text-white/60 truncate italic font-medium">
            Étudiant Vendeur
          </span>
        </div>
        <Button 
          onClick={() => onBuy(product.id)}
          className="rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 h-9 px-4"
        >
          Acheter
        </Button>
      </CardFooter>
    </Card>
  )
}

