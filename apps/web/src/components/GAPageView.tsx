'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, Suspense } from 'react'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

function GAPageViewInternal() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    const gaId = process.env.NEXT_PUBLIC_GA_ID
    if (!gaId || !window.gtag) return

    const url = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '')
    window.gtag('config', gaId, { page_path: url })
  }, [pathname, searchParams])

  return null
}

export default function GAPageView() {
  return (
    <Suspense fallback={null}>
      <GAPageViewInternal />
    </Suspense>
  )
}
