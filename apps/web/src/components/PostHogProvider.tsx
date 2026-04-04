'use client'

import posthog from 'posthog-js'
import { PostHogProvider } from 'posthog-js/react'
import PostHogPageView from './PostHogPageView'
import PostHogAuthProvider from './PostHogAuthProvider'

if (typeof window !== 'undefined') {
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (posthogKey && !posthogKey.includes('placeholder')) {
    posthog.init(posthogKey, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false, 
      mask_all_text: true, 
      mask_all_element_attributes: true,
      persistence: 'localStorage',
      autocapture: true,
      session_recording: {
        maskAllInputs: true, // Haute confidentialité sur les champs de saisie
        maskTextSelector: '.mask-text', // Optionnel : masquer manuellement certains blocs avec cette classe
      }
    })
  }
}

export function CSPostHogProvider({ children }: { children: React.ReactNode }) {
  return (
    <PostHogProvider client={posthog}>
      <PostHogPageView />
      <PostHogAuthProvider />
      {children}
    </PostHogProvider>
  )
}
