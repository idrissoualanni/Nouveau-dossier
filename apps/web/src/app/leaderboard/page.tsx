import type { Metadata } from 'next'
import LeaderboardClient from '@/components/LeaderboardClient'

export const metadata: Metadata = {
  title: 'Classement — Campus Connect',
  description: 'Les etudiants les plus actifs du reseau.',
}

export const dynamic = 'force-dynamic'

export default function LeaderboardPage() {
  return <LeaderboardClient />
}
