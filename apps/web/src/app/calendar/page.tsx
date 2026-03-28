import CalendarClient from '@/components/CalendarClient'

export const metadata = {
  title: 'Agenda | CampusConnect',
  description: 'Retrouvez tous les événements et rendez-vous du campus.',
}

export default function CalendarPage() {
  return (
    <main className="min-h-screen pt-24 pb-12">
      <CalendarClient />
    </main>
  )
}

