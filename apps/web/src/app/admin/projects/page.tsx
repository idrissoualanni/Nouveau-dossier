'use client'

import Link from 'next/link'
import { ChevronLeft, Rocket, Loader2 } from 'lucide-react'
import AdminGuard from '@/components/AdminGuard'

export default function AdminProjectsPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-background pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group">
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Console Admin</span>
          </Link>
          <div className="text-center py-32 bg-muted/30 border border-dashed border-border/60 rounded-[2rem]">
            <Rocket className="w-16 h-16 text-primary/20 mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Gestion des Projets</h1>
            <p className="text-muted-foreground/70">Cette section est en cours de développement.</p>
          </div>
        </div>
      </div>
    </AdminGuard>
  )
}

