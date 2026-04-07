'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Loader2, ShieldAlert } from 'lucide-react'

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()
      
      if (profile?.role === 'admin') {
        setIsAdmin(true)
      } else {
        setIsAdmin(false)
        setTimeout(() => router.push('/feed'), 3000)
      }
    }
    checkAdmin()
  }, [])

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary/90 animate-spin" />
        <p className="text-muted-foreground/50 font-bold uppercase tracking-widest text-xs">Vérification des accès...</p>
      </div>
    )
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Accès Refusé</h2>
        <p className="text-muted-foreground max-w-xs mx-auto mb-8">
          Désolé, cette zone est réservée aux administrateurs de Campus Connect. Retour au feed en cours...
        </p>
      </div>
    )
  }

  return <>{children}</>
}

