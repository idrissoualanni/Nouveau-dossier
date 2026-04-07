import Script from 'next/script'
import RoomsClient from '@/components/RoomsClient'

export const metadata = {
  title: 'Coworking Virtuel | Campus Connect',
  description: 'Rejoignez ou créez des salles d\'étude virtuelles pour réviser avec d\'autres étudiants.',
}

export default function RoomsPage() {
  return (
    <>
      <Script src="https://meet.jit.si/external_api.js" strategy="beforeInteractive" />
      <RoomsClient />
    </>
  )
}
