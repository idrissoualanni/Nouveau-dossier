import type { Metadata } from 'next'
import NotificationsClient from '@/components/NotificationsClient'

export const metadata: Metadata = {
  title: 'Notifications — Campus Connect',
  description: 'Toutes vos notifications en un seul endroit.',
}

export const dynamic = 'force-dynamic'

export default function NotificationsPage() {
  return <NotificationsClient />
}
