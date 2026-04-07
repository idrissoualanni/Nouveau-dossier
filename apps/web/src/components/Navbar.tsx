'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import {
  Home, Search, MessageCircle, Plus, Users, ShoppingBag,
  User as UserIcon, LogOut, ChevronDown, Settings,
  BookOpen, Briefcase, LayoutDashboard, Menu, X as XIcon, Calendar as CalendarIcon, Compass, GraduationCap, Video
} from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import dynamic from 'next/dynamic'
const NotificationDropdown = dynamic(() => import('./NotificationDropdown'), {
  ssr: false,
  loading: () => <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
})
import SearchModal from './SearchModal'
import { ROLE_LABELS } from '@/lib/constants'
import { usePWA } from '@/hooks/use-pwa'
import { Smartphone } from 'lucide-react'

interface UserProfile {
  full_name: string
  role: string
  avatar_url: string | null
}

interface NavbarProps {
  showAdminLink?: boolean
}

export default function Navbar({ showAdminLink }: NavbarProps = {}) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const exploreRef = useRef<HTMLDivElement>(null)
  
  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current
  const router = useRouter()
  const pathname = usePathname()
  const { isInstallable, isInstalled, installApp } = usePWA()

  // Close Explorer on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exploreRef.current && !exploreRef.current.contains(event.target as Node)) {
        setExploreOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const [avatarLoading, setAvatarLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      // Vérifier cache
      const cached = sessionStorage.getItem('cc_user_profile')
      if (cached) {
        const parsed = JSON.parse(cached)
        setIsLoggedIn(true)
        setUser(parsed)
        setAvatarLoading(false)
        return
      }

      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (authUser) {
        setIsLoggedIn(true)
        const { data: profile } = await supabase
          .from('users')
          .select('full_name, role, avatar_url')
          .eq('id', authUser.id)
          .single()
        if (profile) {
          setUser(profile)
          sessionStorage.setItem('cc_user_profile', JSON.stringify(profile))
        }
      }
      setAvatarLoading(false)
    }
    getUser()

    // Invalider le cache au logout
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        sessionStorage.removeItem('cc_user_profile')
        setUser(null)
        setIsLoggedIn(false)
        setAvatarLoading(false)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const primaryLinks = isLoggedIn && user
    ? user.role === 'admin'
      ? [
          { href: '/feed', label: "Actualité", icon: <Home className="w-5 h-5" /> },
          { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-5 h-5" /> },
          { href: '/calendar', label: 'Agenda', icon: <CalendarIcon className="w-5 h-5" /> },
        ]
      : user.role === 'company'
      ? [
          { href: '/feed', label: "Actualité", icon: <Home className="w-5 h-5" /> },
          { href: '/companies/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-5 h-5" /> },
        ]
      : [
          { href: '/feed', label: "Actualité", icon: <Home className="w-5 h-5" /> },
          { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-5 h-5" /> },
          { href: '/calendar', label: 'Agenda', icon: <CalendarIcon className="w-5 h-5" /> },
        ]
    : []

  const exploreLinks = isLoggedIn && user
    ? user.role === 'admin'
      ? [
          { href: '/clubs', label: 'Clubs', icon: <Users className="w-4 h-4" /> },
          { href: '/marketplace', label: 'Boutique', icon: <ShoppingBag className="w-4 h-4" /> },
          { href: '/documents', label: 'Documents', icon: <BookOpen className="w-4 h-4" /> },
        ]
      : user.role === 'company'
      ? []
        : [
            { href: '/clubs', label: 'Clubs Universitaires', icon: <Users className="w-4 h-4" /> },
            { href: '/marketplace', label: 'Boutique Étudiante', icon: <ShoppingBag className="w-4 h-4" /> },
            { href: '/rooms', label: 'Coworking Virtuel', icon: <Video className="w-4 h-4 text-blue-400" /> },
            { href: '/tutoring', label: 'Tutorat Pair-à-Pair', icon: <GraduationCap className="w-4 h-4" /> },
            { href: '/documents', label: 'Documents & Cours', icon: <BookOpen className="w-4 h-4" /> },
            { href: '/careers', label: 'Carrière & Emplois', icon: <Briefcase className="w-4 h-4" /> },
          ]
    : []

  // Hide navbar on login/signup pages
  if (pathname === '/login' || pathname === '/signup') return null

  const publicLinks = [
    { href: '/documents', label: 'Documents', icon: <BookOpen className="w-4 h-4" /> },
  ]

  // Mobile bottom nav links
  const mobileBottomLinks = isLoggedIn && user ? (
    user.role === 'student'
      ? [
          { href: '/feed', label: 'Accueil', icon: <Home className="w-5 h-5" />, isPrimary: false },
          { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-5 h-5" />, isPrimary: false },
          { href: '/projects/new', label: 'Publier', icon: <Plus className="w-5 h-5" />, isPrimary: true },
          { href: '/marketplace', label: 'Boutique', icon: <ShoppingBag className="w-5 h-5" />, isPrimary: false },
          { href: '/profile', label: 'Profil', icon: <UserIcon className="w-5 h-5" />, isPrimary: false },
        ]
      : [
          { href: '/feed', label: 'Accueil', icon: <Home className="w-5 h-5" />, isPrimary: false },
          { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-5 h-5" />, isPrimary: false },
          { href: '/marketplace', label: 'Boutique', icon: <ShoppingBag className="w-5 h-5" />, isPrimary: false },
          { href: '/calendar', label: 'Agenda', icon: <CalendarIcon className="w-5 h-5" />, isPrimary: false },
          { href: '/profile', label: 'Profil', icon: <UserIcon className="w-5 h-5" />, isPrimary: false },
        ]
  ) : []

  return (
    <>
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-2xl border-b border-white/5 supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">

            {/* Logo */}
            <Link href={isLoggedIn ? '/feed' : '/'} className="flex items-center gap-2 group flex-shrink-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary via-indigo-500 to-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 group-hover:scale-105 transition-all duration-300">
                <span className="text-sm sm:text-base font-black text-white italic tracking-tighter">C</span>
              </div>
              <span className="text-base sm:text-xl font-black text-foreground tracking-tight">
                Campus<span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-400">Connect</span>
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {(isLoggedIn ? primaryLinks : publicLinks).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center px-3 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                    pathname === link.href
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted-foreground hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="mr-2">{link.icon}</span>
                  {link.label}
                </Link>
              ))}

              {isLoggedIn && exploreLinks.length > 0 && (
                <div className="relative" ref={exploreRef}>
                  <button
                    onClick={() => setExploreOpen(!exploreOpen)}
                    className={`flex items-center px-3 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                      exploreLinks.some(link => pathname === link.href) || exploreOpen
                        ? 'bg-white/10 text-white'
                        : 'text-muted-foreground hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Compass className="w-5 h-5 mr-2" />
                    Explorer
                    <ChevronDown className={`w-4 h-4 ml-1.5 transition-transform opacity-50 ${exploreOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {exploreOpen && (
                    <div className="absolute top-full left-0 mt-3 w-64 bg-background/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl py-2 animate-fade-in-up origin-top-left ring-1 ring-white/5">
                      {exploreLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setExploreOpen(false)}
                          className={`flex items-center px-4 py-3 text-sm transition-all ${
                            pathname === link.href ? 'text-primary bg-primary/5 font-bold' : 'text-foreground/70 hover:text-white hover:bg-white/5 font-medium'
                          }`}
                        >
                          <span className="mr-3 p-1.5 rounded-lg bg-muted/30 border border-white/5">{link.icon}</span>
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {isLoggedIn && user?.role === 'student' && (
                <Link href="/projects/new" className="flex items-center ml-1 px-4 py-2 rounded-xl text-sm font-bold bg-primary hover:bg-primary/90 text-white transition-all shadow-lg shadow-primary/20">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Publier
                </Link>
              )}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {isLoggedIn ? (
                <>
                  {/* Desktop search */}
                  <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-all hidden md:flex items-center gap-2 border border-white/5"
                    title="Rechercher (Ctrl+K)"
                  >
                    <Search className="w-4 h-4" />
                    <span className="text-xs font-medium mr-1 hidden lg:inline border border-white/10 bg-white/5 px-2 py-0.5 rounded-md text-muted-foreground">Ctrl K</span>
                  </button>

                  {/* Mobile search */}
                  <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-muted-foreground hover:text-white transition-all md:hidden border border-white/5"
                  >
                    <Search className="w-4 h-4" />
                  </button>

                  {isInstallable && !isInstalled && (
                    <button 
                      onClick={installApp}
                      className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-foreground/70 hover:text-white hover:bg-white/10 transition-all animate-pulse shadow-lg shadow-primary/5"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-primary" />
                      Installer l&apos;App
                    </button>
                  )}

                  <NotificationDropdown />

                  {/* Profile menu - desktop */}
                  <div className="relative hidden md:block">
                    <button
                      onClick={() => setMenuOpen(!menuOpen)}
                      className="flex items-center gap-2 px-1.5 py-1.5 rounded-full hover:bg-white/5 transition-all duration-200 border border-transparent hover:border-white/5"
                    >
                      {avatarLoading ? (
                        <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse border border-white/10" />
                      ) : (
                        <Avatar size="default" className="border border-white/10 shadow-inner">
                          {user?.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
                          <AvatarFallback className="bg-gradient-to-br from-primary to-indigo-600 text-white font-black">
                            {user?.full_name?.charAt(0)?.toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <span className="text-sm font-bold text-white/80 hidden lg:block">{user?.full_name || 'Profil'}</span>
                      <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {menuOpen && (
                      <div className="absolute right-0 mt-2 w-60 bg-background/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl py-2 animate-fade-in-up ring-1 ring-white/5">
                        <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground/70 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
                          <UserIcon className="w-4 h-4" /> Mon profil
                        </Link>
                        <Link href="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground/70 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
                          <div className="w-4 h-4 flex items-center justify-center"><Settings className="w-4 h-4" /></div> Paramètres
                        </Link>
                        {user?.role === 'admin' && (
                          <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-blue-400 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
                            <div className="w-4 h-4 flex items-center justify-center">🛡️</div> Administration
                          </Link>
                        )}
                        <hr className="my-1 border-white/5" />
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400/80 hover:text-red-300 hover:bg-red-500/5 transition-all">
                          <LogOut className="w-4 h-4" /> Se déconnecter
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Mobile hamburger */}
                  <button 
                    className="md:hidden p-2 text-muted-foreground hover:text-white rounded-xl hover:bg-white/5 transition-all" 
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Menu"
                  >
                    {menuOpen ? <XIcon className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Link href="/login" className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm text-foreground/70 hover:text-white hover:bg-white/5 transition-all font-medium">
                    Connexion
                  </Link>
                  <Link href="/signup" className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">
                    S&apos;inscrire
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      </nav>

      {/* Mobile Full-screen Menu Panel */}
      {isLoggedIn && menuOpen && (
        <div className="md:hidden fixed inset-0 top-14 z-40 bg-background/98 backdrop-blur-3xl overflow-y-auto pb-24">
          <div className="px-4 py-5 space-y-1.5">
            {/* User info */}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/30 border border-white/5 mb-5 uppercase tracking-wider">
              <Avatar size="xl" className="border border-white/10 ring-4 ring-white/5">
                {user?.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
                <AvatarFallback className="bg-gradient-to-br from-primary to-indigo-600 text-white font-black text-xl">
                  {user?.full_name?.charAt(0)?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-white font-bold text-sm truncate">{user?.full_name}</p>
                <p className="text-muted-foreground text-xs capitalize">{user?.role ? (ROLE_LABELS[user.role as keyof typeof ROLE_LABELS] || user.role) : ''}</p>
              </div>
            </div>

            {/* Search */}
            <button 
              onClick={() => { setMenuOpen(false); setIsSearchOpen(true) }}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/[0.02] border border-white/5 text-muted-foreground hover:text-white hover:bg-white/5 transition-all"
            >
              <div className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
                <Search className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm">Rechercher</span>
            </button>

            {isInstallable && !isInstalled && (
              <button 
                onClick={() => { setMenuOpen(false); installApp() }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-all"
              >
                <div className="w-9 h-9 bg-primary/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <span className="font-bold text-sm text-primary">Installer Campus Connect</span>
              </button>
            )}

            <p className="px-2 pt-4 pb-1 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Navigation</p>
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all ${
                  pathname === link.href
                    ? 'bg-primary/15 text-primary border border-primary/20'
                    : 'text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  pathname === link.href ? 'bg-primary/20' : 'bg-white/5'
                }`}>
                  {link.icon}
                </div>
                {link.label}
              </Link>
            ))}

            {exploreLinks.length > 0 && (
              <>
                <p className="px-2 pt-4 pb-1 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Explorer</p>
                {exploreLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all ${
                      pathname === link.href
                        ? 'bg-primary/15 text-primary border border-primary/20'
                        : 'text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      pathname === link.href ? 'bg-primary/20' : 'bg-white/5'
                    }`}>
                      {link.icon}
                    </div>
                    {link.label}
                  </Link>
                ))}
              </>
            )}

            <p className="px-2 pt-4 pb-1 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Compte</p>
            <Link href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent transition-all">
              <div className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              Mon profil
            </Link>
            <Link href="/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent transition-all">
              <div className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
                <Settings className="w-4 h-4" />
              </div>
              Paramètres
            </Link>
            {user?.role === 'admin' && (
              <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold text-blue-400 hover:text-white hover:bg-white/5 border border-transparent transition-all">
                <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-base">🛡️</span>
                </div>
                Administration
              </Link>
            )}
            {user?.role === 'student' && (
              <Link href="/projects/new" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold text-white bg-primary/90 hover:bg-primary border border-primary/30 transition-all shadow-lg shadow-primary/20">
                <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Plus className="w-4 h-4" />
                </div>
                Publier un projet
              </Link>
            )}
            <button 
              onClick={() => { setMenuOpen(false); handleLogout() }} 
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold text-red-400/80 hover:text-red-300 hover:bg-red-500/5 border border-transparent transition-all"
            >
              <div className="w-9 h-9 bg-red-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <LogOut className="w-4 h-4" />
              </div>
              Se déconnecter
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      {isLoggedIn && mobileBottomLinks.length > 0 && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/92 backdrop-blur-2xl border-t border-white/8">
          <div className="flex items-center justify-around px-1 py-1.5 pb-safe">
            {mobileBottomLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`flex flex-col items-center justify-center gap-0.5 px-2 py-2 rounded-2xl min-w-[56px] transition-all duration-200 ${
                    link.isPrimary 
                      ? 'bg-primary text-white shadow-lg shadow-primary/30 -translate-y-1 scale-110'
                      : isActive 
                        ? 'text-primary' 
                        : 'text-muted-foreground hover:text-foreground/70'
                  }`}
                >
                  {link.icon}
                  <span className="text-[9px] font-bold tracking-tight leading-none mt-0.5">{link.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </>
  )
}
