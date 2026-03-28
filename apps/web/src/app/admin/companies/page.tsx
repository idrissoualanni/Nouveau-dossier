import AdminCompanies from '@/components/AdminCompanies'
import AdminGuard from '@/components/AdminGuard'

export default function AdminCompaniesPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-background pt-20">
        <AdminCompanies />
      </div>
    </AdminGuard>
  )
}

