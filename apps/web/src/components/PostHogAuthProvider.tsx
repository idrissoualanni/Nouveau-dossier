'use client'

import { useEffect } from 'react'
import { usePostHog } from 'posthog-js/react'
import { createClient } from '@/lib/supabase'

export default function PostHogAuthProvider() {
  const posthog = usePostHog()
  const supabase = createClient()

  useEffect(() => {
    // Identity sync from Supabase to PostHog
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        posthog.identify(session.user.id, {
          email: session.user.email,
          // Nous pourrions ajouter plus de propriétés ici (ex: université)
        })
      } else if (event === 'SIGNED_OUT') {
        posthog.reset()
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [posthog, supabase])

  return null
}
