'use client'

import React from 'react'
import { AlertCircle } from 'lucide-react'
import { useMarketplace } from '@/hooks/use-marketplace'
import MarketplaceHeader from './marketplace/MarketplaceHeader'
import MarketplaceFilters from './marketplace/MarketplaceFilters'
import MarketplaceGrid from './marketplace/MarketplaceGrid'
import PaymentSimulation from './PaymentSimulation'

export default function MarketplaceClient() {
  const {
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
    products
  } = useMarketplace()

  return (
    <div className="min-h-screen bg-background pt-14 sm:pt-6 pb-32 md:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Modular Header */}
        <MarketplaceHeader stats={stats} />

        {/* Modular Filters & Search */}
        <MarketplaceFilters 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          products={products}
          stats={stats}
        />

        {/* Modular Grid Area */}
        <MarketplaceGrid 
          products={filteredProducts}
          loading={loading}
          searchTerm={searchTerm}
          onBuy={setSelectedProduct}
        />

        {/* Sentinel Security Footer */}
        <div className="mt-20 p-8 rounded-[3rem] bg-amber-500/5 border border-amber-500/10 flex flex-col md:flex-row items-center gap-6 shadow-xl shadow-amber-500/5">
          <div className="p-4 rounded-2xl bg-amber-500/10">
            <AlertCircle className="w-8 h-8 text-amber-500 flex-shrink-0" />
          </div>
          <div className="space-y-2 text-center md:text-left">
            <h4 className="text-lg font-black text-amber-200 uppercase tracking-tighter">🛡️ Conseils Sentinel - Transactions Sécurisées</h4>
            <p className="text-sm text-amber-200/40 leading-relaxed font-medium">
              Privilégie les remises en main propre en lieux publics du campus. 
              Ne communique jamais tes codes bancaires ou Mobile Money. 
              En cas de problème, contacte l&apos;administrateur.
            </p>
          </div>
        </div>
      </div>

      {/* Payment Overlay */}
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
