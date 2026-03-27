"use client";

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { ShoppingBag, Plus, Search, Filter, AlertCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import ProductCard from './ProductCard'
import PaymentSimulation from './PaymentSimulation'

interface Product {
  id: string
  title: string
  description: string | null
  price_fcfa: number
  type: string
  images: string[] | null
  seller_id: string
  status: string
  created_at: string
}

export default function MarketplaceClient() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'product' | 'service'>('all')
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
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching marketplace:', error)
    } else if (data) {
      setProducts(data as Product[])
    }
    setLoading(false)
  }

  const handleBuy = (product: Product) => {
    setSelectedProduct(product)
  }

  const handlePaymentSuccess = async (method: string) => {
    if (!selectedProduct) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not logged in')

      // Create order in DB
      const { error } = await supabase
        .from('orders')
        .insert({
          buyer_id: user.id,
          listing_id: selectedProduct.id,
          status: 'paid',
          payment_method: method
        })

      if (error) throw error

      // Optionally update listing status to 'sold' if it was a product
      if (selectedProduct.type === 'product') {
        await supabase
          .from('listings')
          .update({ status: 'sold' })
          .eq('id', selectedProduct.id)
      }

      // Refresh products
      fetchProducts()
    } catch (err) {
      console.error('Error recording order:', err)
    } finally {
      setSelectedProduct(null)
    }
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || p.type === filterType
    return matchesSearch && matchesType && p.status === 'active'
  })

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-blue-500 font-bold tracking-widest uppercase text-xs">
              <ShoppingBag className="w-4 h-4" />
              <span>Marketplace Étudiante</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              Trouve tout sur ton <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Campus</span>
            </h1>
            <p className="text-white/40 max-w-lg">
              Achète et vends des objets, livres, ou propose tes services à la communauté étudiante en toute sécurité.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Link 
              href="/marketplace/manage"
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/5 text-amber-400 font-bold hover:bg-white/10 hover:text-amber-300 transition-all border border-white/10 shadow-lg shadow-amber-500/5 group"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Gérer ma boutique</span>
            </Link>
            <Link 
              href="/marketplace/new"
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold hover:from-blue-500 hover:to-indigo-500 transition-all shadow-xl shadow-blue-600/20 group"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              <span>Vendre un article</span>
            </Link>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
          <div className="lg:col-span-8 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Que cherches-tu aujourd'hui ?"
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/[0.03] border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>
          <div className="lg:col-span-4 flex gap-2">
            <button 
              onClick={() => setFilterType('all')}
              className={`flex-1 py-4 px-4 rounded-2xl border transition-all text-sm font-bold ${
                filterType === 'all' 
                ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' 
                : 'bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/[0.05]'
              }`}
            >
              Tous
            </button>
            <button 
              onClick={() => setFilterType('product')}
              className={`flex-1 py-4 px-4 rounded-2xl border transition-all text-sm font-bold ${
                filterType === 'product' 
                ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' 
                : 'bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/[0.05]'
              }`}
            >
              Produits
            </button>
            <button 
              onClick={() => setFilterType('service')}
              className={`flex-1 py-4 px-4 rounded-2xl border transition-all text-sm font-bold ${
                filterType === 'service' 
                ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' 
                : 'bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/[0.05]'
              }`}
            >
              Services
            </button>
          </div>
        </div>

        {/* Main Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-white/20 font-medium">Chargement du campus...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} onBuy={() => handleBuy(p)} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 px-4 text-center border-2 border-dashed border-white/5 rounded-3xl">
            <div className="w-20 h-20 rounded-full bg-white/[0.02] flex items-center justify-center mb-6">
              <ShoppingBag className="w-10 h-10 text-white/10" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Aucun article trouvé</h3>
            <p className="text-white/40 max-w-sm mb-8">
              Nous n'avons trouvé aucun résultat pour ta recherche. Pourquoi ne pas être le premier à vendre quelque chose ?
            </p>
            <Link 
              href="/marketplace/new"
              className="px-8 py-3 rounded-xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all border border-white/10"
            >
              Publier une annonce
            </Link>
          </div>
        )}

        {/* Security Alert */}
        <div className="mt-20 p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-amber-500 flex-shrink-0" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-amber-200">Conseils de sécurité</h4>
            <p className="text-sm text-amber-200/40 leading-relaxed">
              Pour ta sécurité, privilégie toujours les remises en main propre sur les lieux publics du campus. Ne partage jamais tes codes secrets Mobile Money.
            </p>
          </div>
        </div>
      </div>

      {/* Payment Simulation Modal */}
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
