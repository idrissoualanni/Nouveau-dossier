'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { ShoppingBag, Trash2, Edit, Loader2, AlertCircle, ExternalLink } from 'lucide-react'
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

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Mes Annonces</h1>
          <p className="text-white/40 text-sm">Gère tes articles et services en vente sur le campus.</p>
        </div>
        <Link 
          href="/marketplace/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
        >
          Nouvelle annonce
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 flex items-center gap-6 hover:bg-white/[0.05] transition-all">
              <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0">
                {p.images && p.images[0] ? (
                  <Image src={p.images[0]} alt={p.title} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/10">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                )}
                {p.status === 'sold' && (
                  <div className="absolute inset-0 bg-green-500/60 backdrop-blur-sm flex items-center justify-center">
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Vendu</span>
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-white truncate mb-1">{p.title}</h3>
                <p className="text-blue-400 font-bold mb-2">{formatPrice(p.price_fcfa)}</p>
                <div className="flex items-center gap-4 text-xs text-white/30">
                  <span>Publiée le {new Date(p.created_at).toLocaleDateString()}</span>
                  <span className={`px-2 py-0.5 rounded-full border ${
                    p.status === 'active' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-green-500/10 border-green-500/20 text-green-400'
                  }`}>
                    {p.status === 'active' ? 'En vente' : 'Vendu'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link 
                  href={`/marketplace`}
                  className="p-3 rounded-xl bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-all"
                  title="Voir l'annonce"
                >
                  <ExternalLink className="w-5 h-5" />
                </Link>
                <button 
                  disabled={deletingId === p.id}
                  onClick={() => handleDelete(p.id)}
                  className="p-3 rounded-xl bg-red-500/5 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Supprimer"
                >
                  {deletingId === p.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white/[0.02] border-2 border-dashed border-white/5 rounded-3xl">
          <ShoppingBag className="w-12 h-12 text-white/10 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Aucune annonce trouvée</h2>
          <p className="text-white/40 mb-8 max-w-xs mx-auto">Tu n'as pas encore mis d'articles en vente sur le campus.</p>
          <Link 
            href="/marketplace/new"
            className="px-6 py-3 rounded-xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all border border-white/10"
          >
            Créer ma première annonce
          </Link>
        </div>
      )}

      {/* Security note */}
      <div className="mt-12 p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-4">
        <AlertCircle className="w-6 h-6 text-blue-400 flex-shrink-0" />
        <p className="text-sm text-blue-100/40">
          Une fois qu&apos;un article est vendu, pense à mettre à jour son statut pour ne plus recevoir de demandes. Les annonces supprimées ne peuvent pas être récupérées.
        </p>
      </div>
    </div>
  )
}
