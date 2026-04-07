'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Plus, MessageCircle, User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MobileBottomNavProps {
  role?: string
  isLoggedIn: boolean
  userId?: string
}

const navItems = [
  { href: '/feed',     icon: Home,          label: 'Accueil' },
  { href: '/discover', icon: Search,        label: 'Decouvrir' },
  { href: '/messages', icon: MessageCircle, label: 'Messages' },
]

export default function MobileBottomNav({ role, isLoggedIn, userId }: MobileBottomNavProps) {
  const pathname = usePathname()

  if (!isLoggedIn) return null

  const profileHref = userId ? `/profile/${userId}` : '/profile'

  const isActive = (href: string) => {
    if (href === '/feed') return pathname === '/feed' || pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <nav
      aria-label="Navigation principale mobile"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center justify-around px-2 py-2 bg-background/95 backdrop-blur-xl border-t border-border"
           style={{ height: 'var(--bottom-nav-height)' }}>

        {/* Accueil */}
        <Link
          href="/feed"
          aria-label="Accueil"
          className={cn(
            'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200',
            isActive('/feed')
              ? 'text-foreground bg-muted'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Home
            className="w-5 h-5"
            strokeWidth={isActive('/feed') ? 2.5 : 1.75}
          />
          <span className="text-[9px] font-medium">Accueil</span>
        </Link>

        {/* Decouvrir */}
        <Link
          href="/discover"
          aria-label="Decouvrir des membres"
          className={cn(
            'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200',
            isActive('/discover')
              ? 'text-foreground bg-muted'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Search
            className="w-5 h-5"
            strokeWidth={isActive('/discover') ? 2.5 : 1.75}
          />
          <span className="text-[9px] font-medium">Decouvrir</span>
        </Link>

        {/* Publier — CTA central */}
        <Link
          href="/projects/new"
          aria-label="Publier un projet"
          className="flex flex-col items-center gap-0.5 -mt-3"
        >
          <span className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 transition-transform duration-150 active:scale-95">
            <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />
          </span>
          <span className="text-[9px] font-medium text-muted-foreground">Publier</span>
        </Link>

        {/* Messages */}
        <Link
          href="/messages"
          aria-label="Messages"
          className={cn(
            'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200',
            isActive('/messages')
              ? 'text-foreground bg-muted'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <MessageCircle
            className="w-5 h-5"
            strokeWidth={isActive('/messages') ? 2.5 : 1.75}
          />
          <span className="text-[9px] font-medium">Messages</span>
        </Link>

        {/* Profil */}
        <Link
          href={profileHref}
          aria-label="Mon profil"
          className={cn(
            'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200',
            pathname.startsWith('/profile')
              ? 'text-foreground bg-muted'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <User
            className="w-5 h-5"
            strokeWidth={pathname.startsWith('/profile') ? 2.5 : 1.75}
          />
          <span className="text-[9px] font-medium">Profil</span>
        </Link>
      </div>
    </nav>
  )
}
