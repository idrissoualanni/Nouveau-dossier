'use client'

import { useSidebar, SidebarTrigger } from '@/components/ui/sidebar'
import { usePathname } from 'next/navigation'

/**
 * Bouton flottant pour ouvrir la sidebar (visible uniquement quand elle est fermée).
 * Positionné en haut à gauche, comme Claude.
 */
export function SidebarOpenButton() {
  const { state } = useSidebar()
  const pathname = usePathname()

  // Masquer sur login/signup
  if (pathname === '/login' || pathname === '/signup') return null
  // Masquer quand la sidebar est déjà ouverte
  if (state === 'expanded') return null

  return (
    <div className="hidden md:block fixed top-3 left-3 z-50">
      <SidebarTrigger className="w-8 h-8 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-colors" />
    </div>
  )
}
