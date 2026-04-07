'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  MapPin, 
  Clock, 
  ShoppingBag, 
  Star, 
  ShieldCheck, 
  ArrowLeft,
  Mail,
  ExternalLink,
  Loader2,
  Package,
  Wrench
} from 'lucide-react'
import Link from 'next/link'
import ProductCard from '../ProductCard'
import { Button } from '../ui/button'
import { getOptimizedUrl } from '@/lib/cloudinary'

interface Seller {
  id: string
  full_name: string
  avatar_url: string | null
  university: string | null
  bio: string | null
  created_at: string
  is_entrepreneur: boolean
  verified: boolean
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

export default function SellerProfileClient({ sellerId }: { sellerId: string }) {
  const [seller, setSeller] = useState<Seller | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchSellerData() {
      setLoading(true)
      try {
        // Fetch seller profile
        const { data: sellerData, error: sellerError } = await supabase
          .from('users')
          .select('*')
          .eq('id', sellerId)
          .single()

        if (sellerError) throw sellerError
        setSeller(sellerData as Seller)

        // Fetch seller products
        const { data: productsData, error: productsError } = await supabase
          .from('listings')
          .select('*')
          .eq('seller_id', sellerId)
          .eq('status', 'active')
          .order('created_at', { ascending: false })

        if (productsError) throw productsError
        setProducts(productsData as Product[])

      } catch (err) {
        console.error('Error fetching seller data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchSellerData()
  }, [sellerId, supabase])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    )
  }

  if (!seller) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-white p-6 text-center">
        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6">
          <User className="w-10 h-10 text-muted-foreground/50" />
        </div>
        <h2 className="text-2xl font-black mb-2">Vendeur introuvable</h2>
        <p className="text-muted-foreground mb-8 max-w-xs">Ce compte n'existe plus ou a été désactivé par l'administrateur.</p>
        <Link href="/marketplace">
          <Button variant="outline">Retour au Marketplace</Button>
        </Link>
      </div>
    )
  }

  const joinDate = new Date(seller.created_at).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="min-h-screen bg-background pt-6 pb-32">
      
      {/* Background Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation */}
        <div className="mb-10">
          <Link 
            href="/marketplace"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-bold uppercase tracking-widest pt-0.5">Marketplace</span>
          </Link>
        </div>

        {/* Profile Card (Premium AURA Design) */}
        <div className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50 group-hover:opacity-70 transition-opacity" />
          
          <div className="relative bg-muted/30 backdrop-blur-3xl border border-border rounded-[3rem] p-8 md:p-12 mb-16 shadow-2xl shadow-primary/5">
            
            <div className="flex flex-col md:flex-row gap-8 md:items-center">
              
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] bg-muted/30 border-2 border-white/10 overflow-hidden ring-8 ring-primary/5">
                  {seller.avatar_url ? (
                    <img 
                      src={getOptimizedUrl(seller.avatar_url, 'avatar')} 
                      alt={seller.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10">
                      <User className="w-16 h-16" />
                    </div>
                  )}
                </div>
                {seller.verified && (
                  <div className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-2xl shadow-xl shadow-primary/40 border-2 border-[#020617]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tighter uppercase italic">
                      {seller.full_name}
                    </h1>
                    {seller.is_entrepreneur && (
                      <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/5">
                        Pro
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground font-bold text-xs uppercase tracking-widest pt-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      {seller.university || 'Campus Connect'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      Membre depuis {joinDate}
                    </div>
                  </div>
                </div>

                <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl font-medium">
                  {seller.bio || "Cet étudiant n'a pas encore rédigé sa bio de vendeur."}
                </p>

                <div className="flex flex-wrap gap-3 pt-4">
                  <Button variant="outline" className="rounded-2xl gap-2 border-white/10 hover:border-white/20 px-6 font-black uppercase text-[10px] tracking-widest h-11">
                    <Mail className="w-4 h-4" /> Contacter
                  </Button>
                  <Link href={`/profile/${sellerId}`}>
                    <Button variant="ghost" className="rounded-2xl gap-2 text-muted-foreground hover:text-white px-6 font-black uppercase text-[10px] tracking-widest h-11">
                      Voir le profil étudiant <ExternalLink className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Stats */}
              <div className="md:w-64 grid grid-cols-2 md:grid-cols-1 gap-4">
                <div className="bg-white/5 rounded-3xl p-6 border border-white/5 hover:border-primary/20 transition-all group/stat">
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-foreground/50 text-[10px] font-black uppercase tracking-widest">Articles actifs</span>
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-black text-white group-hover:text-primary transition-colors">{products.length}</span>
                      <ShoppingBag className="w-5 h-5 text-white/10" />
                    </div>
                  </div>
                </div>
                <div className="bg-white/5 rounded-3xl p-6 border border-white/5 hover:border-emerald-500/20 transition-all group/stat">
                   <div className="flex flex-col gap-1">
                    <span className="text-muted-foreground/50 text-[10px] font-black uppercase tracking-widest">Réputation</span>
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-black text-white group-hover:text-emerald-500 transition-colors">4.8</span>
                      <Star className="w-5 h-5 text-amber-500 fill-amber-500/20" />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Listings Section */}
        <div className="space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase flex items-center gap-4">
              <span className="w-12 h-1 bg-primary rounded-full" />
              Annonces en ligne
            </h2>
            <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-[10px] font-black text-muted-foreground/70 uppercase tracking-widest">
              {products.length} Objet{products.length > 1 ? 's' : ''}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.length > 0 ? (
              products.map((p, index) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ 
                    duration: 0.6, 
                    delay: index * 0.1,
                    ease: [0.23, 1, 0.32, 1]
                  }}
                >
                  <ProductCard product={p} onBuy={() => {}} />
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                <Package className="w-12 h-12 text-white/5 mx-auto mb-6" />
                <p className="text-muted-foreground/50 font-black uppercase tracking-widest text-sm">Aucune annonce active pour le moment</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
