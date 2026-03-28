import CorrectionClient from '@/components/CorrectionClient'

export const metadata = {
  title: 'Agent de Correction | Campus Connect',
  description: 'Analyse et correction autonome de vos exercices et projets par IA.',
}

export default function CorrectionPage() {
  return (
    <main className="min-h-screen pt-20 bg-background">
      <CorrectionClient />
    </main>
  )
}
