'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  ShoppingBag, Plus, Search, AlertCircle, Loader2, 
  Package, Wrench, Gift, Grid3X3, BookOpen, Cpu, Shirt, Coffee, Armchair
} from 'lucide-react'
import Link from 'next/link'
import ProductCard from './ProductCard'
import PaymentSimulation from './PaymentSimulation'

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

const CATEGORIES = [
  { id: 'all', label: 'Tout', icon: Grid3X3 },
  { id: 'service', label: 'Services', icon: Wrench },
  { id: 'free', label: 'Gratuits', icon: Gift },
  { id: 'Livre', label: 'Livres', icon: BookOpen },
  { id: 'Électronique', label: 'Électronique', icon: Cpu },
  { id: 'Vêtement', label: 'Vêtements', icon: Shirt },
  { id: 'Nourriture', label: 'Nourriture', icon: Coffee },
  { id: 'Meuble', label: 'Meubles', icon: Armchair },
]

export default function MarketplaceClient() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching marketplace:', error)
    } else if (data) {
      setProducts(data as Product[])
    }
    setLoading(false)
  }

  const handleBuy = (productId: string) => {
    const product = products.find(p => p.id === productId)
    if (product) setSelectedProduct(product)
  }

  const handlePaymentSuccess = async (method: string) => {
    if (!selectedProduct) return
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not logged in')

      const { error } = await supabase.from('orders').insert({
        buyer_id: user.id,
        listing_id: selectedProduct.id,
        status: 'paid',
        payment_method: method
      })
      if (error) throw error

      if (selectedProduct.type === 'product') {
        await supabase.from('listings').update({ status: 'sold' }).eq('id', selectedProduct.id)
      }
      fetchProducts()
    } catch (err) {
      console.error('Error recording order:', err)
    } finally {
      setSelectedProduct(null)
    }
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = !searchTerm || 
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.description?.toLowerCase().includes(searchTerm.toLowerCase())
    
    let matchesFilter = true
    if (activeFilter === 'free') matchesFilter = p.is_free || p.price_fcfa === 0
    else if (activeFilter === 'service') matchesFilter = p.type === 'service'
    else if (activeFilter !== 'all') matchesFilter = p.category === activeFilter
    
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: products.length,
    services: products.filter(p => p.type === 'service').length,
    free: products.filter(p => p.is_free || p.price_fcfa === 0).length,
  }

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-primary font-black tracking-widest uppercase text-xs">
              <ShoppingBag className="w-4 h-4" />
              <span>Marketplace Étudiante</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              Trouve tout sur ton{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-400">
                Campus
              </span>
            </h1>
            <p className="text-white/40 max-w-lg leading-relaxed">
              Achète, vends, donne ou propose un service. La solidarité étudiante en action.
            </p>

            {/* Stats pills */}
            <div className="flex items-center gap-3 flex-wrap pt-1">
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60">
                {stats.total} annonces
              </span>
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400">
                {stats.services} services
              </span>
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1">
                <Gift className="w-3 h-3" /> {stats.free} gratuits
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Link 
              href="/marketplace/manage"
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/5 text-amber-400 font-bold hover:bg-white/10 hover:text-amber-300 transition-all border border-white/10 group"
            >
              <Package className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Ma boutique</span>
            </Link>
            <Link 
              href="/marketplace/new"
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 group"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              <span>Publier</span>
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Recherche un livre, un service, un meuble..."
            className="w-full pl-14 pr-6 py-4 rounded-2xl bg-white/[0.03] border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors text-xs font-bold"
            >
              Effacer
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon
            return (
              <button
                key={cat.id}
                onClick={() => setActiveFilter(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-bold whitespace-nowrap transition-all ${
                  activeFilter === cat.id
                    ? 'bg-primary/10 border-primary/50 text-primary shadow-lg shadow-primary/5'
                    : 'bg-white/[0.02] border-white/10 text-white/40 hover:bg-white/[0.04] hover:text-white/70'
                }`}
              >
                <Icon className="w-4 h-4" />
                {cat.label}
                {cat.id !== 'all' && (
                  <span className="text-[10px] opacity-60">
                    ({
                      cat.id === 'free' ? stats.free :
                      cat.id === 'service' ? stats.services :
                      products.filter(p => p.category === cat.id).length
                    })
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-white/20 font-medium">Chargement du campus...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <>
            <p className="text-xs text-white/30 font-bold uppercase tracking-widest mb-5">
              {filteredProducts.length} résultat{filteredProducts.length > 1 ? 's' : ''}
              {searchTerm ? ` pour "${searchTerm}"` : ''}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} onBuy={() => handleBuy(p.id)} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 px-4 text-center border-2 border-dashed border-white/5 rounded-[2.5rem]">
            <div className="w-20 h-20 rounded-full bg-white/[0.02] flex items-center justify-center mb-6 ring-8 ring-white/[0.01]">
              <ShoppingBag className="w-10 h-10 text-white/10" />
            </div>
            <h3 className="text-xl font-black text-white mb-2">Aucun article trouvé</h3>
            <p className="text-white/40 max-w-sm mb-8 leading-relaxed">
              {searchTerm 
                ? `Aucun résultat pour "${searchTerm}". Essaie d'autres mots-clés.`
                : 'Sois le premier à publier une annonce pour la communauté !'
              }
            </p>
            <Link 
              href="/marketplace/new"
              className="px-8 py-3.5 rounded-2xl bg-primary text-white font-black hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
            >
              Publier une annonce
            </Link>
          </div>
        )}

        {/* Sentinel Security Alert */}
        <div className="mt-16 p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-black text-amber-200">🛡️ Conseils Sentinel - Transactions Sécurisées</h4>
            <p className="text-sm text-amber-200/40 leading-relaxed">
              Privilégie les remises en main propre en lieux publics du campus. 
              Ne communique jamais tes codes bancaires ou Mobile Money. 
              En cas de problème, contacte l'administrateur.
            </p>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {selectedProduct && (
        <PaymentSimulation 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onSuccess={handlePaymentSuccess} 
        />
      )}
    </div>
  )
}
