'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import NotificationDropdown from '@/components/NotificationDropdown'

interface MobileTopBarProps {
  isLoggedIn: boolean
  onSearchOpen?: () => void
}

export default function MobileTopBar({ isLoggedIn, onSearchOpen }: MobileTopBarProps) {
  if (!isLoggedIn) return null

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 md:hidden flex items-center justify-between px-4 bg-background/95 backdrop-blur-xl border-b border-white/[0.06]"
      style={{ height: 'var(--topbar-height)' }}
    >
      {/* Logo */}
      <Link href="/feed" className="flex items-center gap-2">
        <span className="text-base font-black uppercase tracking-tight text-white">
          Campus<span className="text-blue-400">Connect</span>
        </span>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onSearchOpen}
          aria-label="Rechercher"
          className="w-9 h-9 flex items-center justify-center rounded-xl text-white/50 hover:text-white hover:bg-white/[0.06] transition-colors"
        >
          <Search className="w-5 h-5" strokeWidth={1.75} />
        </button>
        {isLoggedIn && <NotificationDropdown />}
      </div>
    </header>
  )
}
