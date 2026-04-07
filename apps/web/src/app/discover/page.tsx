import type { Metadata } from 'next'
import DiscoverClient from '@/components/DiscoverClient'

export const metadata: Metadata = {
  title: 'Decouvrir — Campus Connect',
  description: 'Trouve des etudiants, des competences et des universites a travers l\'Afrique francophone.',
}

export const dynamic = 'force-dynamic'

export default function DiscoverPage() {
  return <DiscoverClient />
}
