import AdminUsers from '@/components/AdminUsers'
import AdminGuard from '@/components/AdminGuard'

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-slate-950 pt-20">
        <AdminUsers />
      </div>
    </AdminGuard>
  )
}
