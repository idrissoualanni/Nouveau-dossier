'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Home, Plus, MessageCircle, ShoppingBag, User as UserIcon, Settings, LogOut, ChevronDown, Menu, X, Users, Briefcase, Search } from 'lucide-react'

interface UserProfile {
  full_name: string
  role: string
  avatar_url: string | null
}

export default function Navbar() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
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

  const navLinks = isLoggedIn
    ? [
        { href: '/feed', label: 'Feed', icon: <Home className="w-4 h-4" /> },
        { href: '/projects/new', label: 'Publier', icon: <Plus className="w-4 h-4" /> },
        { href: '/clubs', label: 'Clubs', icon: <Users className="w-4 h-4" /> },
        { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-4 h-4" /> },
        { href: '/marketplace', label: 'Marketplace', icon: <ShoppingBag className="w-4 h-4" /> },
        ...(user?.role === 'company' ? [{ href: '/recruitment', label: 'Recrutement', icon: <Briefcase className="w-4 h-4" /> }] : []),
      ]
    : []

  const profileHref = user?.role === 'company' ? '/companies/profile' : '/profile'

  // Hide navbar on login/signup pages
  if (pathname === '/login' || pathname === '/signup') return null

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href={isLoggedIn ? '/feed' : '/'} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <span className="text-sm font-bold text-white">C</span>
            </div>
            <span className="text-lg font-bold text-white hidden sm:block">
              Campus<span className="text-blue-400">Connect</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          {isLoggedIn && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    pathname === link.href
                      ? 'bg-blue-600/15 text-blue-300'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="mr-1.5">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                {/* Profile menu */}
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
                      {user?.full_name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <span className="text-sm text-white/80 hidden sm:block">{user?.full_name || 'Profil'}</span>
                    <ChevronDown className={`w-4 h-4 text-white/40 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl py-2 animate-fade-in-up">
                      <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
                        <UserIcon className="w-4 h-4" /> Mon profil
                      </Link>
                      {user?.role === 'admin' && (
                        <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all" onClick={() => setMenuOpen(false)}>
                          <Settings className="w-4 h-4" /> Administration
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
                <Link href="/signup" className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-600/20 transition-all">
                  S&apos;inscrire
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            {isLoggedIn && (
              <button className="md:hidden p-2 text-white/60 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        {isLoggedIn && menuOpen && (
          <div className="md:hidden pb-4 border-t border-white/5 mt-2 pt-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  pathname === link.href
                    ? 'bg-blue-600/15 text-blue-300'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="mr-2">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
