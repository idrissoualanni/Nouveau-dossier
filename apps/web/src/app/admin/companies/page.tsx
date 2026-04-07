import AdminCompanies from '@/components/AdminCompanies'
import AdminGuard from '@/components/AdminGuard'

export default function AdminCompaniesPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-background px-4 sm:px-6 py-6">
        <AdminCompanies />
      </div>
    </AdminGuard>
  )
}

