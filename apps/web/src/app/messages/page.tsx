import { Suspense } from 'react'
import MessagesClient from '@/components/MessagesClient'

export const metadata = {
  title: 'Messagerie | Campus Connect',
  description: 'Échangez en direct avec les autres étudiants de votre campus.',
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Chargement...</div>}>
      <MessagesClient />
    </Suspense>
  )
}
