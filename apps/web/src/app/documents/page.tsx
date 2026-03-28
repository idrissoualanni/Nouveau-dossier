import DocumentBrowser from '@/components/DocumentBrowser'

export const metadata = {
  title: 'Bibliothèque - Campus Connect',
  description: 'Explorez et téléchargez les ressources partagées par les étudiants.',
}

export default function DocumentsPage() {
  return (
    <main className="min-h-screen pt-20">
      <DocumentBrowser />
    </main>
  )
}

