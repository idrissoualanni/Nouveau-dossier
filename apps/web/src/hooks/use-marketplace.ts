'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { toast } from 'sonner'

export interface Product {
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

export function useMarketplace() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  
  const supabase = createClient()

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setProducts(data as Product[])
    } catch (error: any) {
      toast.error("Erreur de chargement du Marketplace.")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = !searchTerm || 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      
      let matchesFilter = true
      if (activeFilter === 'free') matchesFilter = p.is_free || p.price_fcfa === 0
      else if (activeFilter === 'service') matchesFilter = p.type === 'service'
      else if (activeFilter !== 'all') matchesFilter = p.category === activeFilter
      
      return matchesSearch && matchesFilter
    })
  }, [products, searchTerm, activeFilter])

  const stats = useMemo(() => ({
    total: products.length,
    services: products.filter(p => p.type === 'service').length,
    free: products.filter(p => p.is_free || p.price_fcfa === 0).length,
  }), [products])

  const handlePaymentSuccess = async (method: string) => {
    if (!selectedProduct) return
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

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
      
      toast.success("Achat réussi !")
      fetchProducts()
    } catch (err: any) {
      toast.error("Erreur commande: " + err.message)
    } finally {
      setSelectedProduct(null)
    }
  }

  return {
    products,
    filteredProducts,
    loading,
    searchTerm,
    setSearchTerm,
    activeFilter,
    setActiveFilter,
    selectedProduct,
    setSelectedProduct,
    stats,
    handlePaymentSuccess,
    fetchProducts
  }
}
