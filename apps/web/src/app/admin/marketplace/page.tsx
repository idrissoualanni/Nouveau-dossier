'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { 
  ChevronLeft, ShoppingBag, Users, 
  Package, DollarSign, Loader2, ArrowRight,
  TrendingUp, Clock, ShieldCheck
} from 'lucide-react'
import AdminGuard from '@/components/AdminGuard'

interface Entrepreneur {
  id: string
  full_name: string
  email: string
  is_entrepreneur: boolean
}

interface Listing {
  id: string
  title: string
  price_fcfa: number
  status: string
  created_at: string
  seller_id: string
}

export default function AdminMarketplacePage() {
  const [entrepreneurs, setEntrepreneurs] = useState<Entrepreneur[]>([])
  const [recentListings, setRecentListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    
    // Fetch entrepreneurs
    const { data: entData } = await supabase
      .from('users')
      .select('id, full_name, email, is_entrepreneur')
      .eq('is_entrepreneur', true)
      .limit(10)

    // Fetch recent listings
    const { data: listData } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)

    if (entData) setEntrepreneurs(entData)
    if (listData) setRecentListings(listData)
    setLoading(false)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
  }

  return (
    <AdminGuard>
      <div className="min-h-screen bg-background pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group">
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-black uppercase tracking-widest">Retour Dashboard</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Gestion Marketplace</h1>
              <p className="text-muted-foreground text-sm">Supervisez l'activité commerciale des étudiants sur le campus.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-5 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3">
                <ShoppingBag className="w-6 h-6 text-amber-500" />
                <div>
                  <p className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest">Revenus Plateforme</p>
                  <p className="text-lg font-bold text-foreground">0 FCFA</p>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
              <p className="text-muted-foreground/50 text-[10px] font-black uppercase tracking-widest">Analyse des flux commerciaux...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Entrepreneurs Section */}
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-2 px-2">
                  <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                    <Users className="w-4 h-4" /> Entrepreneurs Actifs
                  </h2>
                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-md">
                    {entrepreneurs.length} Stars
                  </span>
                </div>
                
                <div className="space-y-3">
                  {entrepreneurs.length === 0 ? (
                    <div className="p-12 text-center bg-muted/30 border border-border/60 rounded-[2rem]">
                      <p className="text-muted-foreground/50 text-xs font-bold italic">Aucun entrepreneur pour le moment</p>
                    </div>
                  ) : (
                    entrepreneurs.map(e => (
                      <div key={e.id} className="bg-muted/30 border border-border/60 p-4 rounded-3xl flex items-center justify-between hover:bg-muted/40 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-indigo-600/20 border border-border/60 flex items-center justify-center text-blue-400 font-bold">
                            {e.full_name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground group-hover:text-blue-400 transition-colors">{e.full_name}</p>
                            <p className="text-[10px] text-muted-foreground/70 truncate max-w-[150px]">{e.email}</p>
                          </div>
                        </div>
                        <Link href={`/profile/${e.id}`} className="p-2.5 rounded-xl bg-muted/40 text-muted-foreground/50 hover:text-foreground transition-all">
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Listings Section */}
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-2 px-2">
                  <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                    <Package className="w-4 h-4" /> Dernières Annonces
                  </h2>
                </div>

                <div className="space-y-3">
                  {recentListings.length === 0 ? (
                    <div className="p-12 text-center bg-muted/30 border border-border/60 rounded-[2rem]">
                      <p className="text-muted-foreground/50 text-xs font-bold italic">Aucun article en vente</p>
                    </div>
                  ) : (
                    recentListings.map(l => (
                      <div key={l.id} className="bg-muted/30 border border-border/60 p-5 rounded-3xl flex items-center gap-6 hover:bg-muted/40 transition-all relative overflow-hidden group">
                        <div className={`absolute top-0 right-0 w-24 h-24 blur-[40px] -z-10 opacity-0 group-hover:opacity-10 transition-opacity ${l.status === 'sold' ? 'bg-emerald-500' : 'bg-primary/90'}`} />
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-foreground truncate mb-1">{l.title}</h3>
                          <p className="text-xs text-blue-400 font-black">{formatPrice(l.price_fcfa)}</p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                            l.status === 'active' ? 'bg-primary/10 border-primary/20 text-blue-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          }`}>
                            {l.status === 'active' ? 'En vente' : 'Vendu'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminGuard>
  )
}

