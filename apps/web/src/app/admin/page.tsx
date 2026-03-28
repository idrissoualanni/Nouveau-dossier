import AdminDashboardClient from '@/components/AdminDashboardClient'
import AdminGuard from '@/components/AdminGuard'

export default function AdminPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-background pt-20">
        <AdminDashboardClient />
      </div>
    </AdminGuard>
  )
}

