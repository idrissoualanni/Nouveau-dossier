assu# Plan 1 — Design System & Navigation Architecture

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformer Campus Connect en vrai réseau social avec une sidebar desktop + barre mobile, et un design system cohérent qui s'applique à toutes les pages automatiquement.

**Architecture:** Remplacement du top navbar desktop par une sidebar gauche fixe (240px, collapsible à 64px). Le mobile garde une barre de navigation basse. Le layout.tsx est mis à jour pour inclure la sidebar dans un conteneur flex. La Navbar.tsx existante est découpée en 3 composants : Sidebar (desktop), MobileTopBar (mobile header), MobileBottomNav (mobile footer).

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind 4, TypeScript, Lucide React, Geist font (déjà installé), Framer Motion (déjà installé)

---

## Périmètre de ce plan

Ce plan couvre uniquement la **fondation** — design system et navigation. Il ne touche pas au contenu des pages (Feed, Profile, etc.). Tout changement ici s'applique automatiquement à toutes les pages.

Plans suivants :
- Plan 2 : Feed + Profile + Nouvelles pages (/discover, /leaderboard, /notifications)
- Plan 3 : Login/Signup + Pages secondaires (Clubs, Documents, Messages, Settings)

---

## Cartographie des fichiers

### Modifiés
| Fichier | Rôle |
|---|---|
| `apps/web/src/app/globals.css` | Design tokens, animations, utilitaires globaux |
| `apps/web/src/app/layout.tsx` | Structure flex sidebar + main, import nouveaux composants |
| `apps/web/src/components/Navbar.tsx` | Réduire au minimum (mobile only) ou supprimer et déléguer |

### Créés
| Fichier | Rôle |
|---|---|
| `apps/web/src/components/nav/Sidebar.tsx` | Sidebar desktop fixe (logo + liens + user card) |
| `apps/web/src/components/nav/MobileTopBar.tsx` | Header mobile slim (logo + search + notif) |
| `apps/web/src/components/nav/MobileBottomNav.tsx` | Bottom nav mobile 5 items |
| `apps/web/src/components/nav/NavUserMenu.tsx` | Menu utilisateur réutilisable (dropdown logout/settings) |
| `apps/web/src/components/nav/index.ts` | Re-exports |

---

## Task 1 : Design System — globals.css

**Fichiers :**
- Modifier : `apps/web/src/app/globals.css`

- [ ] **Step 1.1 : Lire le fichier complet actuel**

```bash
cat apps/web/src/app/globals.css
```

- [ ] **Step 1.2 : Remplacer globals.css avec le nouveau design system**

Remplacer le contenu complet par :

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

/* ============================================
   DESIGN TOKENS — Campus Connect
   ============================================ */

@theme inline {
  /* Colors */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);

  /* Charts */
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);

  /* Sidebar */
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* Typography */
  --font-sans: var(--font-sans);
  --font-heading: var(--font-sans);

  /* Radius */
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}

/* ============================================
   LAYOUT TOKENS — Sidebar dimensions
   ============================================ */

:root {
  --sidebar-width: 240px;
  --sidebar-width-collapsed: 64px;
  --topbar-height: 56px;
  --bottom-nav-height: 64px;
}

/* ============================================
   BASE STYLES
   ============================================ */

html {
  scroll-behavior: smooth;
}

body {
  font-family: var(--font-sans), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ============================================
   SCROLLBAR
   ============================================ */

::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.25);
  border-radius: 999px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.45);
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* ============================================
   ANIMATION KEYFRAMES
   ============================================ */

@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fade-in-down {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes slide-in-left {
  from { opacity: 0; transform: translateX(-16px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes scale-in {
  from { opacity: 0; transform: scale(0.95); }
  to   { opacity: 1; transform: scale(1); }
}

@keyframes blur-in {
  from { opacity: 0; filter: blur(8px); transform: scale(0.98); }
  to   { opacity: 1; filter: blur(0);   transform: scale(1); }
}

@keyframes shimmer {
  from { background-position: -400px 0; }
  to   { background-position: 400px 0; }
}

/* ============================================
   ANIMATION UTILITY CLASSES
   ============================================ */

.animate-fade-in       { animation: fade-in      0.2s ease both; }
.animate-fade-in-up    { animation: fade-in-up   0.3s ease both; }
.animate-fade-in-down  { animation: fade-in-down 0.2s ease both; }
.animate-slide-in-left { animation: slide-in-left 0.3s ease both; }
.animate-scale-in      { animation: scale-in     0.2s ease both; }
.animate-blur-in       { animation: blur-in      0.4s ease both; }

/* Stagger helpers */
.animation-delay-75  { animation-delay: 75ms; }
.animation-delay-100 { animation-delay: 100ms; }
.animation-delay-150 { animation-delay: 150ms; }
.animation-delay-200 { animation-delay: 200ms; }
.animation-delay-300 { animation-delay: 300ms; }

/* ============================================
   SKELETON / SHIMMER
   ============================================ */

.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0.04) 25%,
    rgba(255,255,255,0.08) 50%,
    rgba(255,255,255,0.04) 75%
  );
  background-size: 400px 100%;
  animation: shimmer 1.4s infinite linear;
}

/* ============================================
   GLASS PANELS
   ============================================ */

.glass {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.glass-md {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

/* ============================================
   FOCUS RING (Accessibilité)
   ============================================ */

:focus-visible {
  outline: 2px solid hsl(var(--primary));
  outline-offset: 2px;
  border-radius: 6px;
}

/* ============================================
   REDUCED MOTION
   ============================================ */

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* ============================================
   SLIDE-UP ANIMATION (legacy compat)
   ============================================ */

@keyframes slide-up {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  animation: slide-up 0.3s ease both;
}
```

- [ ] **Step 1.3 : Vérifier que le serveur compile sans erreur**

```bash
# Le serveur tourne déjà sur 3005 — vérifier dans le terminal qu'il n'y a pas d'erreur de compilation
# Ouvrir http://localhost:3005 et confirmer que la page s'affiche
```

- [ ] **Step 1.4 : Commit**

```bash
cd "Campus connect"
git add apps/web/src/app/globals.css
git commit -m "feat(design): update design system tokens and animation utilities"
```

---

## Task 2 : Composant MobileBottomNav

**Fichiers :**
- Créer : `apps/web/src/components/nav/MobileBottomNav.tsx`

Ce composant est la barre de navigation basse sur mobile — la signature des vraies applis sociales.

- [ ] **Step 2.1 : Créer le dossier nav**

```bash
mkdir -p apps/web/src/components/nav
```

- [ ] **Step 2.2 : Créer MobileBottomNav.tsx**

```tsx
// apps/web/src/components/nav/MobileBottomNav.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home, MessageCircle, Plus, Search, User
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface MobileBottomNavProps {
  role?: string
  isLoggedIn: boolean
}

const studentLinks = [
  { href: '/feed',         label: 'Accueil',  icon: Home          },
  { href: '/discover',     label: 'Decouvrir', icon: Search        },
  { href: '/projects/new', label: 'Publier',   icon: Plus, isPrimary: true },
  { href: '/messages',     label: 'Messages',  icon: MessageCircle },
  { href: '/profile',      label: 'Profil',    icon: User          },
]

const companyLinks = [
  { href: '/feed',                label: 'Accueil',   icon: Home          },
  { href: '/messages',            label: 'Messages',  icon: MessageCircle },
  { href: '/companies/dashboard', label: 'Dashboard', icon: Plus, isPrimary: true },
  { href: '/profile',             label: 'Profil',    icon: User          },
]

export default function MobileBottomNav({ role, isLoggedIn }: MobileBottomNavProps) {
  const pathname = usePathname()

  if (!isLoggedIn) return null
  if (pathname === '/login' || pathname === '/signup') return null

  const links = role === 'company' ? companyLinks : studentLinks

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 md:hidden"
      style={{ height: 'var(--bottom-nav-height)' }}
      aria-label="Navigation mobile"
    >
      {/* Frosted glass background */}
      <div className="absolute inset-0 bg-[#020617]/90 backdrop-blur-xl border-t border-white/[0.06]" />

      <div className="relative h-full flex items-center justify-around px-2">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href ||
            (link.href !== '/feed' && pathname.startsWith(link.href) && link.href !== '/profile') ||
            (link.href === '/profile' && (pathname === '/profile' || pathname.startsWith('/profile/')))

          if (link.isPrimary) {
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-label={link.label}
                className="flex flex-col items-center justify-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 active:scale-95 transition-transform">
                  <Icon className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
              </Link>
            )
          }

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-label={link.label}
              className="flex flex-col items-center justify-center gap-1 min-w-[52px] py-1"
            >
              <div className={cn(
                'relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-200',
                isActive ? 'text-white' : 'text-white/35 hover:text-white/60'
              )}>
                {isActive && (
                  <div className="absolute inset-0 bg-white/[0.07] rounded-2xl" />
                )}
                <Icon
                  className="w-5 h-5 relative z-10"
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
              </div>
              <span className={cn(
                'text-[9px] font-bold uppercase tracking-wider leading-none',
                isActive ? 'text-white' : 'text-white/30'
              )}>
                {link.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
```

- [ ] **Step 2.3 : Commit**

```bash
git add apps/web/src/components/nav/MobileBottomNav.tsx
git commit -m "feat(nav): add mobile bottom navigation bar"
```

---

## Task 3 : Composant MobileTopBar

**Fichiers :**
- Créer : `apps/web/src/components/nav/MobileTopBar.tsx`

Header mobile slim (logo + bouton search + notifications). Visible uniquement sur mobile.

- [ ] **Step 3.1 : Créer MobileTopBar.tsx**

```tsx
// apps/web/src/components/nav/MobileTopBar.tsx
'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'

const NotificationDropdown = dynamic(
  () => import('@/components/NotificationDropdown'),
  { ssr: false, loading: () => <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" /> }
)

interface MobileTopBarProps {
  isLoggedIn: boolean
  onSearchOpen: () => void
}

export default function MobileTopBar({ isLoggedIn, onSearchOpen }: MobileTopBarProps) {
  const pathname = usePathname()
  if (pathname === '/login' || pathname === '/signup') return null

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 md:hidden"
      style={{ height: 'var(--topbar-height)' }}
    >
      <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-xl border-b border-white/[0.05]" />

      <div className="relative h-full flex items-center justify-between px-4">
        {/* Logo */}
        <Link
          href={isLoggedIn ? '/feed' : '/'}
          className="flex items-center gap-2 group"
          aria-label="Campus Connect — Accueil"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary via-indigo-500 to-primary flex items-center justify-center shadow-lg shadow-primary/20 group-active:scale-95 transition-transform">
            <span className="text-sm font-black text-white italic tracking-tighter">C</span>
          </div>
          <span className="text-base font-black text-white tracking-tight">
            Campus<span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-400">Connect</span>
          </span>
        </Link>

        {/* Right actions */}
        {isLoggedIn && (
          <div className="flex items-center gap-1">
            <button
              onClick={onSearchOpen}
              aria-label="Rechercher"
              className="w-9 h-9 flex items-center justify-center rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-all active:scale-95"
            >
              <Search className="w-4 h-4" />
            </button>
            <NotificationDropdown />
          </div>
        )}
      </div>
    </header>
  )
}
```

- [ ] **Step 3.2 : Commit**

```bash
git add apps/web/src/components/nav/MobileTopBar.tsx
git commit -m "feat(nav): add mobile top bar (logo + search + notifications)"
```

---

## Task 4 : Composant Sidebar (desktop)

**Fichiers :**
- Créer : `apps/web/src/components/nav/Sidebar.tsx`

La sidebar desktop fixe gauche — le changement le plus impactant. Visible uniquement sur `md:` et au-dessus.

- [ ] **Step 4.1 : Créer Sidebar.tsx**

```tsx
// apps/web/src/components/nav/Sidebar.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Home, MessageCircle, Plus, Search, User, Calendar,
  Users, BookOpen, Briefcase, ShoppingBag, Settings,
  LogOut, Trophy, Bell, Compass, LayoutDashboard,
  GraduationCap, Video, ChevronDown, Smartphone
} from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase'
import SearchModal from '@/components/SearchModal'
import dynamic from 'next/dynamic'
import { usePWA } from '@/hooks/use-pwa'

const NotificationDropdown = dynamic(
  () => import('@/components/NotificationDropdown'),
  { ssr: false, loading: () => <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" /> }
)

interface SidebarLink {
  href: string
  label: string
  icon: React.ElementType
  badge?: number
}

interface UserProfile {
  full_name: string
  role: string
  avatar_url: string | null
}

const supabaseClient = createClient()

export default function Sidebar() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const { isInstallable, isInstalled, installApp } = usePWA()

  useEffect(() => {
    const getUser = async () => {
      const cached = sessionStorage.getItem('cc_user_profile')
      if (cached) {
        setIsLoggedIn(true)
        setUser(JSON.parse(cached))
        return
      }
      const { data: { user: authUser } } = await supabaseClient.auth.getUser()
      if (authUser) {
        setIsLoggedIn(true)
        const { data: profile } = await supabaseClient
          .from('users')
          .select('full_name, role, avatar_url')
          .eq('id', authUser.id)
          .single()
        if (profile) {
          setUser(profile)
          sessionStorage.setItem('cc_user_profile', JSON.stringify(profile))
        }
      }
    }
    getUser()

    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        sessionStorage.removeItem('cc_user_profile')
        setUser(null)
        setIsLoggedIn(false)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    await supabaseClient.auth.signOut()
    router.push('/login')
  }

  if (pathname === '/login' || pathname === '/signup') return null
  if (!isLoggedIn) return null

  const mainLinks: SidebarLink[] = user?.role === 'admin'
    ? [
        { href: '/feed',        label: 'Actualite',   icon: Home          },
        { href: '/messages',    label: 'Messages',    icon: MessageCircle },
        { href: '/calendar',    label: 'Agenda',      icon: Calendar      },
        { href: '/admin',       label: 'Admin',       icon: LayoutDashboard },
        { href: '/notifications', label: 'Notifications', icon: Bell      },
      ]
    : user?.role === 'company'
    ? [
        { href: '/feed',                label: 'Actualite',   icon: Home             },
        { href: '/companies/dashboard', label: 'Dashboard',   icon: LayoutDashboard  },
        { href: '/messages',            label: 'Messages',    icon: MessageCircle    },
        { href: '/notifications',       label: 'Notifications', icon: Bell           },
      ]
    : [
        { href: '/feed',         label: 'Actualite',    icon: Home          },
        { href: '/discover',     label: 'Decouvrir',    icon: Search        },
        { href: '/messages',     label: 'Messages',     icon: MessageCircle },
        { href: '/notifications', label: 'Notifications', icon: Bell        },
        { href: '/leaderboard',  label: 'Classement',   icon: Trophy        },
        { href: '/calendar',     label: 'Agenda',       icon: Calendar      },
      ]

  const exploreLinks: SidebarLink[] = user?.role === 'student'
    ? [
        { href: '/clubs',     label: 'Clubs',       icon: Users       },
        { href: '/documents', label: 'Documents',   icon: BookOpen    },
        { href: '/careers',   label: 'Carrieres',   icon: Briefcase   },
        { href: '/marketplace', label: 'Boutique',  icon: ShoppingBag },
        { href: '/tutoring',  label: 'Tutorat',     icon: GraduationCap },
        { href: '/rooms',     label: 'Coworking',   icon: Video       },
        { href: '/ai-tutor',  label: 'Aura IA',     icon: Compass     },
      ]
    : []

  const isActive = (href: string) => {
    if (href === '/feed') return pathname === '/feed'
    if (href === '/profile') return pathname === '/profile' || pathname.startsWith('/profile/')
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      <aside
        className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 z-50 border-r border-white/[0.05] bg-[#020617]"
        style={{ width: 'var(--sidebar-width)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 h-16 flex-shrink-0 border-b border-white/[0.04]">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-indigo-500 to-primary flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0">
            <span className="text-sm font-black text-white italic tracking-tighter">C</span>
          </div>
          <span className="text-lg font-black text-white tracking-tight">
            Campus<span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-400">Connect</span>
          </span>
        </div>

        {/* Scrollable nav area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide py-3 px-3 space-y-0.5">

          {/* Main links */}
          {mainLinks.map((link) => {
            const Icon = link.icon
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group',
                  active
                    ? 'bg-primary/10 text-white'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 flex-shrink-0 transition-colors',
                    active ? 'text-primary' : 'text-current'
                  )}
                  strokeWidth={active ? 2.5 : 1.8}
                />
                <span className="truncate">{link.label}</span>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
              </Link>
            )
          })}

          {/* Publier button (student only) */}
          {user?.role === 'student' && (
            <Link
              href="/projects/new"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-150 bg-primary text-white hover:bg-primary/90 active:scale-[0.98] shadow-lg shadow-primary/20 mt-2"
            >
              <Plus className="w-5 h-5 flex-shrink-0" strokeWidth={2.5} />
              <span>Publier un projet</span>
            </Link>
          )}

          {/* Separator + Explore */}
          {exploreLinks.length > 0 && (
            <>
              <div className="px-3 pt-5 pb-1">
                <span className="text-[9px] font-black uppercase tracking-[0.15em] text-white/20">Explorer</span>
              </div>
              {exploreLinks.map((link) => {
                const Icon = link.icon
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150',
                      active
                        ? 'bg-primary/10 text-white'
                        : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
                    )}
                  >
                    <Icon
                      className={cn('w-4 h-4 flex-shrink-0', active ? 'text-primary' : 'text-current')}
                      strokeWidth={active ? 2.5 : 1.8}
                    />
                    <span className="truncate">{link.label}</span>
                  </Link>
                )
              })}
            </>
          )}
        </div>

        {/* Bottom section — user card + actions */}
        <div className="flex-shrink-0 border-t border-white/[0.04] p-3 space-y-1">

          {/* Search */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all"
            aria-label="Rechercher"
          >
            <Search className="w-4 h-4 flex-shrink-0" strokeWidth={1.8} />
            <span className="flex-1 text-left">Rechercher</span>
            <span className="text-[9px] font-mono bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-white/30">⌘K</span>
          </button>

          {/* Settings */}
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
              isActive('/settings') ? 'bg-primary/10 text-white' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
            )}
          >
            <Settings className="w-4 h-4 flex-shrink-0" strokeWidth={1.8} />
            <span>Parametres</span>
          </Link>

          {/* Notifications (sidebar) */}
          <div className="px-3 py-2">
            <NotificationDropdown />
          </div>

          {/* Install PWA */}
          {isInstallable && !isInstalled && (
            <button
              onClick={installApp}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-primary/70 hover:text-primary hover:bg-primary/5 transition-all"
            >
              <Smartphone className="w-4 h-4 flex-shrink-0" strokeWidth={1.8} />
              <span>Installer l&apos;App</span>
            </button>
          )}

          {/* User card */}
          <div className="relative pt-1" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.05] transition-all group"
              aria-label="Menu utilisateur"
            >
              <Avatar className="w-8 h-8 rounded-xl border border-white/10 flex-shrink-0">
                {user?.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
                <AvatarFallback className="bg-gradient-to-br from-primary to-indigo-600 text-white font-black text-xs rounded-xl">
                  {user?.full_name?.charAt(0)?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-bold text-white truncate">{user?.full_name}</p>
                <p className="text-[10px] text-white/30 uppercase tracking-wide truncate">{user?.role}</p>
              </div>
              <ChevronDown
                className={cn('w-4 h-4 text-white/30 flex-shrink-0 transition-transform', userMenuOpen && 'rotate-180')}
              />
            </button>

            {userMenuOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-1 bg-[#0d1220] border border-white/10 rounded-2xl shadow-2xl py-1.5 animate-fade-in-up">
                <Link
                  href="/profile"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all"
                >
                  <User className="w-4 h-4" />
                  Mon profil
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all"
                >
                  <Settings className="w-4 h-4" />
                  Parametres
                </Link>
                <div className="my-1.5 border-t border-white/5" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400/80 hover:text-red-400 hover:bg-red-500/5 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Se deconnecter
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
```

- [ ] **Step 4.2 : Commit**

```bash
git add apps/web/src/components/nav/Sidebar.tsx
git commit -m "feat(nav): add desktop sidebar with role-based navigation"
```

---

## Task 5 : Index des exports nav

**Fichiers :**
- Créer : `apps/web/src/components/nav/index.ts`

- [ ] **Step 5.1 : Créer l'index**

```ts
// apps/web/src/components/nav/index.ts
export { default as Sidebar } from './Sidebar'
export { default as MobileTopBar } from './MobileTopBar'
export { default as MobileBottomNav } from './MobileBottomNav'
```

- [ ] **Step 5.2 : Commit**

```bash
git add apps/web/src/components/nav/index.ts
git commit -m "feat(nav): add nav components index"
```

---

## Task 6 : Mise à jour layout.tsx

**Fichiers :**
- Modifier : `apps/web/src/app/layout.tsx`

C'est le changement le plus visible : ajouter la sidebar dans le layout.

- [ ] **Step 6.1 : Mettre à jour layout.tsx**

Remplacer le contenu complet de `layout.tsx` par :

```tsx
import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { cn } from '@/lib/utils'
import { CSPostHogProvider } from '@/components/PostHogProvider'
import InstallPWA from '@/components/InstallPWA'
import GAPageView from '@/components/GAPageView'
import { Sidebar } from '@/components/nav'
import ClientNavWrapper from '@/components/nav/ClientNavWrapper'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'Campus Connect — Le réseau des étudiants africains',
  description:
    "Connectez-vous avec des étudiants, clubs et entreprises à travers l'Afrique francophone. Publiez vos projets, trouvez de l'aide et lancez votre carrière.",
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: true,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={cn('dark font-sans', geist.variable)}>
      <head>
        {/* PWA install prompt capture — before React hydrates */}
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('beforeinstallprompt', function(e) {
            e.preventDefault();
            window.__pwaInstallEvent = e;
          });
        `}} />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Campus Connect" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="msapplication-TileImage" content="/icons/icon-192x192.png" />
        <meta name="msapplication-TileColor" content="#4f46e5" />
        <meta name="theme-color" content="#4f46e5" />

        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
        `}</Script>
        <Script id="service-worker" strategy="lazyOnload">{`
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js').then(function(reg) {
                if ('Notification' in window && Notification.permission === 'default') {
                  Notification.requestPermission();
                }
              }).catch(function() {});
            });
          }
        `}</Script>
      </head>
      <body className="antialiased bg-[#020617]">
        <script src="https://meet.jit.si/external_api.js" async />
        <CSPostHogProvider>
          <GAPageView />

          {/* Desktop sidebar — hidden on mobile */}
          <Sidebar />

          {/* Mobile navigation (top bar + bottom bar) */}
          <ClientNavWrapper />

          {/* Main content — offset for sidebar on desktop, offset for top/bottom bars on mobile */}
          <main
            className={cn(
              // Mobile: padding-top for MobileTopBar, padding-bottom for MobileBottomNav
              'min-h-screen pt-[var(--topbar-height)] pb-[var(--bottom-nav-height)]',
              // Desktop: padding-left for Sidebar, no top/bottom padding from nav
              'md:pt-0 md:pb-0 md:pl-[var(--sidebar-width)]'
            )}
          >
            {children}
          </main>

          <InstallPWA />
        </CSPostHogProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 6.2 : Créer ClientNavWrapper.tsx**

Ce composant est nécessaire parce que `MobileTopBar` et `MobileBottomNav` ont besoin de l'état auth (client-side). On les importe ici pour éviter de rendre layout.tsx un client component.

```tsx
// apps/web/src/components/nav/ClientNavWrapper.tsx
'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import MobileTopBar from './MobileTopBar'
import MobileBottomNav from './MobileBottomNav'
import SearchModal from '@/components/SearchModal'

const supabase = createClient()

export default function ClientNavWrapper() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [role, setRole] = useState<string | undefined>()
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    const cached = sessionStorage.getItem('cc_user_profile')
    if (cached) {
      const parsed = JSON.parse(cached)
      setIsLoggedIn(true)
      setRole(parsed.role)
      return
    }
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setIsLoggedIn(true)
        supabase.from('users').select('role').eq('id', user.id).single()
          .then(({ data }) => { if (data) setRole(data.role) })
      }
    })
  }, [])

  return (
    <>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <MobileTopBar isLoggedIn={isLoggedIn} onSearchOpen={() => setIsSearchOpen(true)} />
      <MobileBottomNav isLoggedIn={isLoggedIn} role={role} />
    </>
  )
}
```

Ajouter l'export dans `index.ts` :
```ts
export { default as ClientNavWrapper } from './ClientNavWrapper'
```

- [ ] **Step 6.3 : Désactiver l'ancienne Navbar**

Dans `apps/web/src/components/Navbar.tsx`, chercher le `return (` principal (ligne ~176) et ajouter au début :

```tsx
// DEPRECATED — remplacé par Sidebar + MobileTopBar + MobileBottomNav
// Ce composant sera supprimé après validation du nouveau layout
return null
```

Cette approche conservatrice permet de revenir en arrière si besoin.

- [ ] **Step 6.4 : Vérifier que la page s'affiche correctement**

```bash
# Ouvrir http://localhost:3005
# Desktop (>= 768px) : sidebar gauche visible, contenu décalé à droite
# Mobile (< 768px) : top bar visible en haut, bottom nav en bas, contenu entre les deux
```

- [ ] **Step 6.5 : Commit**

```bash
git add apps/web/src/app/layout.tsx \
        apps/web/src/components/nav/ClientNavWrapper.tsx \
        apps/web/src/components/nav/index.ts \
        apps/web/src/components/Navbar.tsx
git commit -m "feat(layout): switch to sidebar (desktop) + bottom nav (mobile) navigation"
```

---

## Task 7 : Ajustement padding pages existantes

Les pages utilisent actuellement `pt-16 sm:pt-24` (pour compenser le top navbar). Ces valeurs doivent être remplacées par `pt-6 sm:pt-8` sur desktop (la sidebar ne prend pas de hauteur) et rester normales sur mobile (le top bar est géré par le layout).

- [ ] **Step 7.1 : Trouver toutes les occurrences**

```bash
grep -r "pt-16\|pt-20\|pt-24\|sm:pt-24\|sm:pt-28" apps/web/src --include="*.tsx" -l
```

- [ ] **Step 7.2 : Remplacer dans chaque fichier**

Pour chaque fichier trouvé, remplacer le pattern `pt-16 sm:pt-24` (et variantes) par `pt-6 sm:pt-8 md:pt-10`.

Commande de remplacement en masse :
```bash
# Vérifier avant de remplacer
grep -rn "pt-16 sm:pt-24\|pt-16 sm:pt-28\|pt-20 sm:pt-24" apps/web/src --include="*.tsx"

# Remplacer (adapter selon les variantes trouvées)
sed -i 's/pt-16 sm:pt-24/pt-6 sm:pt-8 md:pt-10/g' <fichier>
```

Faire le remplacement fichier par fichier pour contrôler le résultat.

- [ ] **Step 7.3 : Vérifier visuellement**

Ouvrir 3-4 pages différentes (feed, profile, clubs, documents) et confirmer qu'il n'y a pas d'espace vide excessif en haut.

- [ ] **Step 7.4 : Commit**

```bash
git add apps/web/src
git commit -m "fix(layout): adjust page top padding for new sidebar layout"
```

---

## Task 8 : Validation finale

- [ ] **Step 8.1 : Test desktop**

Ouvrir http://localhost:3005 sur desktop (fenêtre > 768px) :
- Sidebar visible à gauche (240px)
- Logo Campus Connect en haut de la sidebar
- Liens de navigation actifs avec indicateur bleu
- Bouton "Publier un projet" visible (students)
- User card en bas avec menu dropdown
- Contenu principal décalé à droite de 240px

- [ ] **Step 8.2 : Test mobile**

Réduire la fenêtre à < 768px :
- Top bar visible (logo + search + notif)
- Sidebar disparait
- Bottom nav visible avec 5 items
- Bouton central (Publier) mis en évidence
- Contenu entre les deux barres

- [ ] **Step 8.3 : Test routes protégées**

- Naviguer vers /login → Sidebar et bottom nav cachés
- Se connecter → Navigation apparait

- [ ] **Step 8.4 : Commit final + push**

```bash
git add -A
git commit -m "feat(plan1): complete design system + navigation architecture"
git push origin feat/profile-redesign-discover-leaderboard-notifications
```

---

## Résultat attendu

Après ce plan :
- Campus Connect ressemble structurellement à Twitter/X sur desktop (sidebar gauche)
- Campus Connect ressemble à Instagram/TikTok sur mobile (bottom nav)
- Le design system est unifié (tokens CSS, animations, glass panels)
- Toutes les pages héritent automatiquement de la nouvelle navigation sans toucher à leur code
- Plan 2 (Feed + Profile) peut commencer immédiatement
