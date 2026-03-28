import RoomJitsiClient from '@/components/RoomJitsiClient'

export const metadata = {
  title: 'Salle d\'Étude | Campus Connect',
  description: 'Rejoignez la salle de révision',
}

export default async function RoomPage({ params }: { params: { id: string } }) {
  // Await params as required in Next.js 14+ app router setup
  const resolvedParams = await params;
  return <RoomJitsiClient roomId={resolvedParams.id} />
}
