'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  ShoppingBag, Trash2, Edit, Loader2, 
  AlertCircle, ExternalLink, TrendingUp, 
  CheckCircle2, Package, DollarSign, ArrowUpRight
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface Product {
  id: string
  title: string
  price_fcfa: number
  status: string
  images: string[] | null
  created_at: string
}

export default function ManageListings() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    fetchMyListings()
  }, [])

  const fetchMyListings = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching my listings:', error)
    } else if (data) {
      setProducts(data as Product[])
    }
    setLoading(false)
  }

  const markAsSold = async (id: string) => {
    const { error } = await supabase
      .from('listings')
      .update({ status: 'sold' })
      .eq('id', id)
    
    if (!error) {
      setProducts(products.map(p => p.id === id ? { ...p, status: 'sold' } : p))
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Es-tu sûr de vouloir supprimer cette annonce ?')) return
    
    setDeletingId(id)
    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', id)
    
    if (error) {
      alert('Erreur lors de la suppression')
    } else {
      setProducts(products.filter(p => p.id !== id))
    }
    setDeletingId(null)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
  }

  const stats = {
    total: products.length,
    active: products.filter(p => p.status === 'active').length,
    sold: products.filter(p => p.status === 'sold').length,
    revenue: products.filter(p => p.status === 'sold').reduce((sum, p) => sum + p.price_fcfa, 0)
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">Espace Entrepreneur</h1>
            <span className="px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-blue-400 text-[10px] font-black uppercase tracking-widest">Étudiant Entrepreneur</span>
          </div>
          <p className="text-muted-foreground text-sm">Gère ta boutique et suis la progression de tes ventes sur le campus.</p>
        </div>
        <Link 
          href="/marketplace/new"
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white font-bold hover:from-primary/90 hover:to-indigo-500 transition-all shadow-xl shadow-primary/20"
        >
          <Package className="w-5 h-5" />
          Ajouter un produit
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Total Produits', value: stats.total, icon: <Package className="w-5 h-5 text-blue-400" />, bg: 'bg-primary/5' },
          { label: 'En Vente', value: stats.active, icon: <TrendingUp className="w-5 h-5 text-emerald-400" />, bg: 'bg-emerald-500/5' },
          { label: 'Vendus', value: stats.sold, icon: <CheckCircle2 className="w-5 h-5 text-purple-400" />, bg: 'bg-purple-500/5' },
          { label: 'Chiffre d\'Affaires', value: formatPrice(stats.revenue), icon: <DollarSign className="w-5 h-5 text-amber-400" />, bg: 'bg-amber-500/5' },
        ].map((s, i) => (
          <div key={i} className={`${s.bg} border border-white/5 rounded-3xl p-6 flex flex-col gap-4 group hover:border-white/10 transition-all`}>
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
              {s.icon}
            </div>
            <div>
              <p className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-[0.2em] mb-1">{s.label}</p>
              <p className="text-xl font-bold text-white">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-sm font-bold text-muted-foreground/70 uppercase tracking-[0.2em] mb-6 ml-1">Mes Articles en Vente</h2>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
          <p className="text-muted-foreground/50 text-[10px] font-black uppercase tracking-widest">Chargement de votre inventaire...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {products.map((p) => (
            <div key={p.id} className="group bg-muted/30 border border-border rounded-[2rem] p-5 flex flex-col sm:flex-row items-center gap-8 hover:bg-muted/50 transition-all relative overflow-hidden">
              {/* Background Glow */}
              <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] -z-10 transition-opacity opacity-0 group-hover:opacity-20 ${p.status === 'sold' ? 'bg-emerald-600' : 'bg-primary'}`} />
              
              <div className="relative w-32 h-32 rounded-[1.5rem] overflow-hidden bg-muted/30 flex-shrink-0 shadow-2xl">
                {p.images && p.images[0] ? (
                  <Image src={p.images[0]} alt={p.title} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/5">
                    <ShoppingBag className="w-12 h-12" />
                  </div>
                )}
                <div className={`absolute top-3 left-3 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest backdrop-blur-md border ${
                  p.status === 'active' ? 'bg-primary/20 border-primary/30 text-blue-400' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                }`}>
                  {p.status === 'active' ? 'En vente' : 'Vendu'}
                </div>
              </div>
              
              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors truncate">{p.title}</h3>
                  <p className="text-blue-400 font-black text-sm">{formatPrice(p.price_fcfa)}</p>
                </div>
                
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Publiée le {new Date(p.created_at).toLocaleDateString()}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-white/10" />
                  <span>ID: {p.id.slice(0, 8)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {p.status === 'active' && (
                  <button
                    onClick={() => markAsSold(p.id)}
                    className="flex-1 sm:flex-none px-5 py-3 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-lg"
                  >
                    Marquer Vendu
                  </button>
                )}
                
                <div className="flex gap-2">
                  <Link 
                    href={`/marketplace`}
                    className="p-3.5 rounded-2xl bg-white/5 text-muted-foreground/70 hover:text-white hover:bg-white/10 transition-all border border-white/5"
                    title="Voir l'annonce"
                  >
                    <ArrowUpRight className="w-5 h-5" />
                  </Link>
                  <button 
                    disabled={deletingId === p.id}
                    onClick={() => handleDelete(p.id)}
                    className="p-3.5 rounded-2xl bg-red-500/5 text-red-400/30 hover:text-red-400 hover:bg-red-500/10 transition-all border border-red-500/10"
                    title="Supprimer"
                  >
                    {deletingId === p.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-white/[0.02] border border-white/5 rounded-[3rem] relative overflow-hidden group">
          <div className="absolute inset-0 bg-primary/5 blur-[120px] group-hover:bg-primary/10 transition-all" />
          <div className="relative z-10">
            <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-white/10" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Ta boutique est vide</h2>
            <p className="text-muted-foreground/70 mb-10 max-w-xs mx-auto text-sm">Deviens Étudiant Entrepreneur en publiant tes premiers articles sur le marketplace.</p>
            <Link 
              href="/marketplace/new"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-primary text-white font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-2xl shadow-primary/40"
            >
              Lancer ma boutique
              <ArrowUpRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      )}

      {/* Insight Section */}
      <div className="mt-16 p-8 rounded-[2.5rem] bg-gradient-to-br from-blue-600/20 to-purple-600/10 border border-white/10 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="max-w-md text-center md:text-left">
            <h3 className="text-2xl font-bold text-white mb-2 italic">Deviens une star du campus !</h3>
            <p className="text-muted-foreground text-xs font-medium leading-relaxed uppercase tracking-wider">
              Les entreprises peuvent désormais voir ton statut d'entrepreneur sur ton profil. C'est une excellente preuve de ton initiative et de tes compétences en gestion.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-3xl font-black text-white italic">PRO</p>
              <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest mt-1">Badge Activé</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

