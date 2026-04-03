'use client'

import posthog from 'posthog-js'
import { PostHogProvider } from 'posthog-js/react'
import { useEffect } from 'react'

if (typeof window !== 'undefined') {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
    person_profiles: 'identified_only',
    capture_pageview: false, // On le fait manuellement pour Next.js (App Router)
    mask_all_text: true, // Masquage par défaut pour la vie privée
    mask_all_element_attributes: true,
  })
}

export function CSPostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Tracking des changements de route pour Next.js
    const handleRouteChange = () => {
      posthog.capture('$pageview')
    }
    
    // Initial capture
    handleRouteChange()
    
    // Note: Dans une application plus complexe, on écouterait les événements de router ici
    // Mais PostHog s'en occupe souvent automatiquement si capture_pageview est true.
    // Ici on reste prudent avec le masquage activé.
  }, [])

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}
