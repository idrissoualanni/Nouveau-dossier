import AdminDashboardClient from '@/components/AdminDashboardClient'
import AdminGuard from '@/components/AdminGuard'

export default function AdminPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-background px-4 sm:px-6 py-6">
        <AdminDashboardClient />
      </div>
    </AdminGuard>
  )
}

