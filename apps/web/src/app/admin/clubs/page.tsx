import AdminClubs from '@/components/AdminClubs'
import AdminGuard from '@/components/AdminGuard'

export default function AdminClubsPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-slate-950 pt-20">
        <AdminClubs />
      </div>
    </AdminGuard>
  )
}
