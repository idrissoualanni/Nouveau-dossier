'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import MobileTopBar from './MobileTopBar'
import MobileBottomNav from './MobileBottomNav'
import dynamic from 'next/dynamic'

const SearchModal = dynamic(() => import('@/components/SearchModal'), { ssr: false })

/**
 * ClientNavWrapper — wraps mobile nav components.
 * Handles auth state for MobileTopBar + MobileBottomNav without
 * making layout.tsx a client component.
 */
export default function ClientNavWrapper() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userId, setUserId] = useState<string | undefined>()
  const [role, setRole] = useState<string | undefined>()
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const supabaseRef = useRef(createClient())
  const supabase = supabaseRef.current

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setIsLoggedIn(true)
        setUserId(user.id)
        // Pull role from session cache
        const cached = sessionStorage.getItem('cc_user_profile')
        if (cached) {
          try {
            const parsed = JSON.parse(cached)
            setRole(parsed.role)
          } catch { /* ignore */ }
        }
      }
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setIsLoggedIn(false)
        setUserId(undefined)
        setRole(undefined)
      } else if (event === 'SIGNED_IN' && session?.user) {
        setIsLoggedIn(true)
        setUserId(session.user.id)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  return (
    <>
      <MobileTopBar
        isLoggedIn={isLoggedIn}
        role={role}
        userId={userId}
        onSearchOpen={() => setIsSearchOpen(true)}
      />
      <MobileBottomNav
        isLoggedIn={isLoggedIn}
        userId={userId}
        role={role}
      />
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  )
}
