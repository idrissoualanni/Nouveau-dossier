'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import {
  Home, MessageCircle, Calendar, Users, ShoppingBag, BookOpen,
  Briefcase, GraduationCap, Video, LayoutDashboard, Settings,
  LogOut, Plus, Search, Zap, ChevronDown, Smartphone,
  Trophy, Compass, Bell,
} from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { ROLE_LABELS } from '@/lib/constants'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import SearchModal from '@/components/SearchModal'
import { usePWA } from '@/hooks/use-pwa'

function NotifBell({ unread }: { unread: number }) {
  return (
    <span className="relative flex items-center justify-center w-4 h-4 flex-shrink-0">
      <Bell className="w-4 h-4" />
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-blue-500 text-[9px] font-black text-white flex items-center justify-center leading-none">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </span>
  )
}

interface UserProfile {
  id: string
  full_name: string
  role: string
  avatar_url: string | null
}

const menuBtnBase = 'rounded-lg transition-all duration-150'
const menuBtnActive = 'bg-blue-600/15 text-blue-400 font-medium'
const menuBtnIdle = 'text-muted-foreground hover:text-foreground hover:bg-muted/50'

export function AppSidebar() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current
  const router = useRouter()
  const pathname = usePathname()
  const { isInstallable, isInstalled, installApp } = usePWA()

  useEffect(() => {
    const getUser = async () => {
      const cached = sessionStorage.getItem('cc_user_profile')
      if (cached) {
        try {
          const parsed = JSON.parse(cached)
          setIsLoggedIn(true)
          setUser(parsed)
          // Notif count in background — reuses cached id, no extra getUser()
          supabase.from('notifications').select('id', { count: 'exact', head: true })
            .eq('user_id', parsed.id).eq('is_read', false)
            .then(({ count }) => setUnreadCount(count ?? 0))
          return
        } catch { sessionStorage.removeItem('cc_user_profile') }
      }
      // Single getUser() — profile + notifs fetched in parallel
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (authUser) {
        setIsLoggedIn(true)
        const [{ data: profile }, { count }] = await Promise.all([
          supabase.from('users').select('full_name, role, avatar_url').eq('id', authUser.id).single(),
          supabase.from('notifications').select('id', { count: 'exact', head: true })
            .eq('user_id', authUser.id).eq('is_read', false),
        ])
        if (profile) {
          const p = { ...profile, id: authUser.id }
          setUser(p)
          sessionStorage.setItem('cc_user_profile', JSON.stringify(p))
        }
        setUnreadCount(count ?? 0)
      }
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        sessionStorage.removeItem('cc_user_profile')
        setUser(null)
        setIsLoggedIn(false)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (pathname === '/login' || pathname === '/signup') return null
  if (!isLoggedIn) return null

  const role = user?.role ?? 'student'

  const primaryLinks = role === 'admin' ? [
    { href: '/feed',     label: 'Accueil',    icon: Home },
    { href: '/messages', label: 'Messages',   icon: MessageCircle },
    { href: '/calendar', label: 'Agenda',     icon: Calendar },
  ] : role === 'club_admin' ? [
    { href: '/feed',         label: 'Accueil',    icon: Home },
    { href: '/messages',     label: 'Messages',   icon: MessageCircle },
    { href: '/club-manager', label: 'Mes Clubs',  icon: Users },
    { href: '/calendar',     label: 'Agenda',     icon: Calendar },
  ] : role === 'company' ? [
    { href: '/feed',                label: 'Accueil',    icon: Home },
    { href: '/companies/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
    { href: '/messages',            label: 'Messages',   icon: MessageCircle },
  ] : [
    { href: '/feed',        label: 'Accueil',    icon: Home },
    { href: '/messages',    label: 'Messages',   icon: MessageCircle },
    { href: '/discover',    label: 'Decouvrir',  icon: Compass },
    { href: '/leaderboard', label: 'Classement', icon: Trophy },
    { href: '/calendar',    label: 'Agenda',     icon: Calendar },
  ]

  const exploreLinks = role === 'student' ? [
    { href: '/clubs',       label: 'Clubs',      icon: Users },
    { href: '/documents',   label: 'Ressources', icon: BookOpen },
    { href: '/careers',     label: 'Carrieres',  icon: Briefcase },
    { href: '/marketplace', label: 'Boutique',   icon: ShoppingBag },
    { href: '/tutoring',    label: 'Tutorat',    icon: GraduationCap },
    { href: '/rooms',       label: 'Coworking',  icon: Video },
    { href: '/ai-tutor',    label: 'Auras IA',   icon: Zap },
  ] : role === 'admin' ? [
    { href: '/clubs',       label: 'Clubs',      icon: Users },
    { href: '/marketplace', label: 'Boutique',   icon: ShoppingBag },
    { href: '/documents',   label: 'Documents',  icon: BookOpen },
  ] : []

  const isActive = (href: string) => {
    if (href === '/feed') return pathname === '/feed' || pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <>
      <Sidebar collapsible="offcanvas" className="border-r border-border">

        {/* ── HEADER ── */}
        <SidebarHeader className="pb-0">
          <div className="flex items-center justify-between px-2 py-3">
            {/* Logo */}
            <Link href="/feed" className="flex items-center gap-2 min-w-0 select-none">
              <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/25">
                <span className="text-white font-black text-xs">C</span>
              </div>
              <span className="font-black text-sm uppercase tracking-widest text-foreground">
                Campus<span className="text-blue-400">Connect</span>
              </span>
            </Link>

            {/* Toggle button — fermer la sidebar (comme Claude) */}
            <SidebarTrigger className="w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors flex-shrink-0" />
          </div>

          {/* CTA Publier — student only */}
          {role === 'student' && (
            <div className="pb-3 px-2">
              <Link
                href="/projects/new"
                className={cn(
                  buttonVariants({ size: 'sm' }),
                  'w-full justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white border-0 shadow-lg shadow-blue-600/20'
                )}
              >
                <Plus className="w-3.5 h-3.5" />
                Publier un projet
              </Link>
            </div>
          )}
        </SidebarHeader>

        {/* ── CONTENT ── */}
        <SidebarContent>

          {/* Primary nav */}
          <SidebarGroup className="py-0">
            <SidebarGroupContent>
              <SidebarMenu>
                {primaryLinks.map((link) => (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                      render={<Link href={link.href} />}
                      isActive={isActive(link.href)}
                      tooltip={link.label}
                      className={cn(menuBtnBase, isActive(link.href) ? menuBtnActive : menuBtnIdle)}
                    >
                      <link.icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Explore */}
          {exploreLinks.length > 0 && (
            <>
              <SidebarSeparator className="bg-muted/60" />
              <SidebarGroup className="py-0">
                <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest text-muted-foreground/60 uppercase px-3 pb-1 pt-2">
                  Explorer
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {exploreLinks.map((link) => (
                      <SidebarMenuItem key={link.href}>
                        <SidebarMenuButton
                          render={<Link href={link.href} />}
                          isActive={isActive(link.href)}
                          tooltip={link.label}
                          className={cn(menuBtnBase, isActive(link.href) ? menuBtnActive : menuBtnIdle)}
                        >
                          <link.icon className="w-4 h-4" />
                          <span>{link.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </>
          )}

          {/* Tools */}
          <SidebarSeparator className="bg-muted/60" />
          <SidebarGroup className="py-0">
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => setIsSearchOpen(true)}
                    tooltip="Rechercher"
                    className={cn(menuBtnBase, menuBtnIdle)}
                  >
                    <Search className="w-4 h-4" />
                    <span>Rechercher</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/notifications" />}
                    isActive={pathname === '/notifications'}
                    tooltip="Notifications"
                    className={cn(menuBtnBase, pathname === '/notifications' ? menuBtnActive : menuBtnIdle)}
                  >
                    <NotifBell unread={unreadCount} />
                    <span>Notifications</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/settings" />}
                    isActive={pathname.startsWith('/settings')}
                    tooltip="Parametres"
                    className={cn(menuBtnBase, pathname.startsWith('/settings') ? menuBtnActive : menuBtnIdle)}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Parametres</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {isInstallable && !isInstalled && (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={installApp}
                      tooltip="Installer l'app"
                      className={cn(menuBtnBase, menuBtnIdle)}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Installer l&apos;app</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* ── FOOTER — User dropdown ── */}
        <SidebarFooter className="border-t border-border pt-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    'flex w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-left text-sm',
                    'transition-colors hover:bg-muted/50',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring'
                  )}
                >
                  <Avatar className="w-7 h-7 rounded-lg flex-shrink-0">
                    {user?.avatar_url && <AvatarImage src={user.avatar_url} alt={user?.full_name} />}
                    <AvatarFallback className="rounded-lg bg-blue-600/20 text-blue-400 text-xs font-bold">
                      {user?.full_name?.slice(0, 2).toUpperCase() ?? '??'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col flex-1 min-w-0 leading-tight">
                    <span className="text-sm font-semibold text-foreground truncate">{user?.full_name}</span>
                    <span className="text-[11px] text-muted-foreground truncate capitalize">
                      {ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role}
                    </span>
                  </div>
                  <ChevronDown className="ml-auto w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="w-56 mb-1">
                  <DropdownMenuItem render={<Link href={user?.id ? `/profile/${user.id}` : '/profile'} />}>
                    Mon profil
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/settings" />}>
                    <Settings className="w-4 h-4 mr-2" />
                    Parametres
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-400 focus:text-red-400 focus:bg-red-400/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Se deconnecter
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

      </Sidebar>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  )
}

export default AppSidebar
