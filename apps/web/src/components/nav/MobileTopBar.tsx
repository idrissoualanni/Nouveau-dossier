'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Search, Menu, X,
  Home, Calendar, Users, ShoppingBag, BookOpen, Briefcase,
  GraduationCap, Video, Zap, Trophy, Bell, Settings, User,
  LayoutDashboard, Compass, MessageCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import NotificationDropdown from '@/components/NotificationDropdown'

interface MobileTopBarProps {
  isLoggedIn: boolean
  role?: string
  userId?: string
  onSearchOpen?: () => void
}

export default function MobileTopBar({ isLoggedIn, role, userId, onSearchOpen }: MobileTopBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const pathname = usePathname()

  if (!isLoggedIn) return null

  const profileHref = userId ? `/profile/${userId}` : '/profile'

  const isActive = (href: string) => {
    if (href === '/feed') return pathname === '/feed' || pathname === '/'
    return pathname.startsWith(href)
  }

  const menuLinks: { href: string; label: string; icon: React.ElementType }[] =
    role === 'admin' ? [
      { href: '/feed',          label: 'Accueil',        icon: Home },
      { href: '/admin',         label: 'Dashboard',      icon: LayoutDashboard },
      { href: '/messages',      label: 'Messages',       icon: MessageCircle },
      { href: '/calendar',      label: 'Agenda',         icon: Calendar },
      { href: '/clubs',         label: 'Clubs',          icon: Users },
      { href: '/marketplace',   label: 'Boutique',       icon: ShoppingBag },
      { href: '/documents',     label: 'Documents',      icon: BookOpen },
      { href: '/notifications', label: 'Notifications',  icon: Bell },
      { href: profileHref,      label: 'Profil',         icon: User },
      { href: '/settings',      label: 'Paramètres',     icon: Settings },
    ] : role === 'club_admin' ? [
      { href: '/feed',          label: 'Accueil',        icon: Home },
      { href: '/club-manager',  label: 'Mes Clubs',      icon: Users },
      { href: '/messages',      label: 'Messages',       icon: MessageCircle },
      { href: '/calendar',      label: 'Agenda',         icon: Calendar },
      { href: '/clubs',         label: 'Tous les clubs', icon: Users },
      { href: '/documents',     label: 'Ressources',     icon: BookOpen },
      { href: '/notifications', label: 'Notifications',  icon: Bell },
      { href: profileHref,      label: 'Profil',         icon: User },
      { href: '/settings',      label: 'Paramètres',     icon: Settings },
    ] : role === 'company' ? [
      { href: '/feed',                  label: 'Accueil',       icon: Home },
      { href: '/companies/dashboard',   label: 'Dashboard',     icon: LayoutDashboard },
      { href: '/messages',              label: 'Messages',      icon: MessageCircle },
      { href: '/careers',               label: 'Carrieres',     icon: Briefcase },
      { href: '/notifications',         label: 'Notifications', icon: Bell },
      { href: profileHref,              label: 'Profil',        icon: User },
      { href: '/settings',              label: 'Paramètres',    icon: Settings },
    ] : [
      { href: '/feed',          label: 'Accueil',       icon: Home },
      { href: '/discover',      label: 'Decouvrir',     icon: Compass },
      { href: '/messages',      label: 'Messages',      icon: MessageCircle },
      { href: '/leaderboard',   label: 'Classement',    icon: Trophy },
      { href: '/calendar',      label: 'Agenda',        icon: Calendar },
      { href: '/clubs',         label: 'Clubs',         icon: Users },
      { href: '/documents',     label: 'Ressources',    icon: BookOpen },
      { href: '/careers',       label: 'Carrieres',     icon: Briefcase },
      { href: '/marketplace',   label: 'Boutique',      icon: ShoppingBag },
      { href: '/tutoring',      label: 'Tutorat',       icon: GraduationCap },
      { href: '/rooms',         label: 'Coworking',     icon: Video },
      { href: '/ai-tutor',      label: 'Auras IA',      icon: Zap },
      { href: '/notifications', label: 'Notifications', icon: Bell },
      { href: profileHref,      label: 'Profil',        icon: User },
      { href: '/settings',      label: 'Paramètres',    icon: Settings },
    ]

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 md:hidden flex items-center justify-between px-4 bg-background/95 backdrop-blur-xl border-b border-border"
        style={{ height: 'var(--topbar-height)' }}
      >
        {/* Logo */}
        <Link href="/feed" className="flex items-center gap-2">
          <span className="text-base font-black uppercase tracking-tight text-foreground">
            Campus<span className="text-blue-400">Connect</span>
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={onSearchOpen}
            aria-label="Rechercher"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            <Search className="w-5 h-5" strokeWidth={1.75} />
          </button>

          <NotificationDropdown />

          {/* Menu burger */}
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu de navigation"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[60] md:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Panel (slide from right) */}
          <div
            className="absolute top-0 right-0 bottom-0 w-72 bg-background border-l border-border flex flex-col"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-border">
              <span className="text-sm font-semibold text-foreground">Menu</span>
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-7 h-7 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Links */}
            <nav className="flex-1 overflow-y-auto py-2">
              {menuLinks.map((link) => {
                const Icon = link.icon
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 transition-colors',
                      active
                        ? 'text-blue-400 bg-blue-600/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                    )}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={active ? 2.5 : 1.75} />
                    <span className="text-sm font-medium">{link.label}</span>
                    {active && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
