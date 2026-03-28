'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import {
  Home, Search, MessageCircle, Plus, Users, ShoppingBag,
  Bell, User as UserIcon, LogOut, ChevronDown, Settings,
  BookOpen, Briefcase, LayoutDashboard, Menu, X as XIcon, Calendar as CalendarIcon, Compass, GraduationCap, Video
} from 'lucide-react'
import dynamic from 'next/dynamic'
const NotificationDropdown = dynamic(() => import('./NotificationDropdown'), {
  ssr: false,
  loading: () => <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
})
import SearchModal from './SearchModal'
import { ROLE_LABELS } from '@/lib/constants'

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
  const supabase = createClient()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (authUser) {
        setIsLoggedIn(true)
        const { data: profile } = await supabase
          .from('users')
          .select('full_name, role, avatar_url')
          .eq('id', authUser.id)
          .single()
        if (profile) setUser(profile)
      }
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  // Lignes principales toujours visibles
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

  // Lignes secondaires dans le dropdown "Explorer"
  const exploreLinks = isLoggedIn && user
    ? user.role === 'admin'
      ? [
          { href: '/clubs', label: 'Clubs', icon: <Users className="w-4 h-4" /> },
          { href: '/marketplace', label: 'Boutique', icon: <ShoppingBag className="w-4 h-4" /> },
          { href: '/documents', label: 'Documents', icon: <BookOpen className="w-4 h-4" /> },
        ]
      : user.role === 'company'
      ? [
          { href: '/documents', label: 'Documents', icon: <BookOpen className="w-4 h-4" /> },
        ]
      : [
          { href: '/clubs', label: 'Clubs Universitaires', icon: <Users className="w-4 h-4" /> },
          { href: '/marketplace', label: 'Boutique Étudiante', icon: <ShoppingBag className="w-4 h-4" /> },
          { href: '/rooms', label: 'Coworking Virtuel', icon: <Video className="w-4 h-4 text-indigo-400" /> },
          { href: '/tutoring', label: 'Tutorat Pair-à-Pair', icon: <GraduationCap className="w-4 h-4" /> },
          { href: '/wiki', label: 'Wiki Campus', icon: <BookOpen className="w-4 h-4" /> },
          { href: '/documents', label: 'Documents & Cours', icon: <BookOpen className="w-4 h-4" /> },
          { href: '/careers', label: 'Carrière & Emplois', icon: <Briefcase className="w-4 h-4" /> },
        ]
    : []

  const profileHref = user?.role === 'company' ? '/companies/profile' : '/profile'

  // Hide navbar on login/signup pages
  if (pathname === '/login' || pathname === '/signup') return null

  const publicLinks = [
    { href: '/documents', label: 'Documents', icon: <BookOpen className="w-4 h-4" /> },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-2xl border-b border-white/5 supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href={isLoggedIn ? '/feed' : '/'} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-indigo-500 to-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 group-hover:scale-105 transition-all duration-300">
              <span className="text-base font-black text-white italic tracking-tighter">C</span>
            </div>
            <span className="text-xl font-black text-white hidden sm:block tracking-tight">
              Campus<span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-400">Connect</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-2">
            {(isLoggedIn ? primaryLinks : publicLinks).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                  pathname === link.href
                    ? 'bg-primary/15 text-primary'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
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
                    className={`flex items-center px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                    exploreLinks.some(link => pathname === link.href) || exploreOpen
                      ? 'bg-white/10 text-white'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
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
                          pathname === link.href ? 'text-primary bg-primary/5 font-bold' : 'text-white/70 hover:text-white hover:bg-white/5 font-medium'
                        }`}
                      >
                        <span className="mr-3 p-1.5 rounded-lg bg-white/[0.03] border border-white/5">{link.icon}</span>
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Publish Button for students */}
            {isLoggedIn && user?.role === 'student' && (
               <Link href="/projects/new" className="flex items-center ml-2 px-4 py-2 rounded-xl text-sm font-bold bg-primary hover:bg-primary/90 text-white transition-all shadow-lg shadow-primary/20">
                 <Plus className="w-5 h-5 mr-1.5" />
                 Publier
               </Link>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <button 
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-all hidden md:flex items-center gap-2 border border-white/5"
                  title="Rechercher (Ctrl+K)"
                >
                  <Search className="w-5 h-5" />
                  <span className="text-xs font-medium mr-2 hidden lg:inline border border-white/10 bg-white/5 px-2 py-0.5 rounded-md text-white/40">Ctrl K</span>
                </button>
                <NotificationDropdown />
                {/* Profile menu */}
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 px-1.5 py-1.5 rounded-full hover:bg-white/5 transition-all duration-200 border border-transparent hover:border-white/5"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-sm font-black text-white border border-white/10 shadow-inner">
                      {user?.full_name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <span className="text-sm font-bold text-white/80 hidden lg:block">{user?.full_name || 'Profil'}</span>
                    <ChevronDown className={`w-4 h-4 text-white/40 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-background/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl py-2 animate-fade-in-up ring-1 ring-white/5">
                      <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
                        <UserIcon className="w-4 h-4" /> Mon profil
                      </Link>

                      {user?.role === 'admin' && (
                        <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-indigo-400 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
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
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                  Connexion
                </Link>
                <Link href="/signup" className="px-4 py-2 rounded-xl text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all font-bold">
                  S&apos;inscrire
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            {isLoggedIn && (
              <button className="md:hidden p-2 text-white/60 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <XIcon className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        {isLoggedIn && menuOpen && (
          <div className="md:hidden pb-6 border-t border-white/5 mt-2 pt-4 px-2 space-y-6">
            <div className="space-y-1">
              <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-2">Navigation</p>
              <button 
              onClick={() => {
                setMenuOpen(false)
                setIsSearchOpen(true)
              }}
              className="w-full text-left py-3 text-2xl font-black text-white/50 flex items-center justify-between group hover:text-white transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/5 shrink-0 rounded-2xl flex items-center justify-center group-hover:bg-indigo-500/20 group-hover:text-indigo-400 group-hover:scale-110 transition-all duration-300">
                  <Search className="w-6 h-6" />
                </div>
                Recherche
              </div>
            </button>

            {primaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    pathname === link.href
                      ? 'bg-primary/15 text-primary'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="mr-3">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="space-y-1">
              <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-2">Explorer</p>
              {exploreLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    pathname === link.href
                      ? 'bg-primary/15 text-primary'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="mr-3 opacity-50">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
            {user?.role === 'student' && (
               <Link href="/projects/new" className="flex items-center px-4 py-3 rounded-xl text-sm font-bold text-white/60 hover:text-white hover:bg-white/5 transition-all">
                 <Plus className="w-5 h-5 mr-3" />
                 Publier
               </Link>
            )}
          </div>
        )}
      </div>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </nav>
  )
}
