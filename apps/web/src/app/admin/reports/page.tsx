import AdminReports from '@/components/AdminReports'
import AdminGuard from '@/components/AdminGuard'

export default function AdminReportsPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-slate-950 pt-20">
        <AdminReports />
      </div>
    </AdminGuard>
  )
}
