'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { BookOpen, Users, Trophy, Loader2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

const features = [
  {
    icon: BookOpen,
    title: 'Partage de savoirs',
    description: 'Documents, cours et ressources partagés par la communauté',
  },
  {
    icon: Users,
    title: 'Réseau étudiant',
    description: 'Connecte-toi avec des milliers d\'étudiants à travers l\'Afrique',
  },
  {
    icon: Trophy,
    title: 'Projets & Carrières',
    description: 'Expose tes projets et trouve des opportunités professionnelles',
  },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? 'Email ou mot de passe incorrect.'
          : error.message
      )
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role, is_suspended')
      .eq('email', email)
      .single()

    if (profile?.is_suspended) {
      await supabase.auth.signOut()
      setError('Votre compte a été suspendu. Veuillez contacter l\'administration.')
      setLoading(false)
      return
    }

    if (profile?.role === 'admin') {
      router.push('/admin/dashboard')
    } else {
      router.push('/feed')
    }
  }

  return (
    <div className="min-h-screen flex -mt-[var(--topbar-height)] md:mt-0 -mb-[var(--bottom-nav-height)] md:mb-0">
      {/* Left panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-800 overflow-hidden">
        {/* Geometric pattern */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          <div className="absolute -top-24 -left-24 w-[500px] h-[500px] rounded-full bg-white/5" />
          <div className="absolute top-1/3 -right-32 w-[400px] h-[400px] rounded-full bg-white/5" />
          <div className="absolute -bottom-20 left-1/4 w-[350px] h-[350px] rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full border border-white/5" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center">
            <span className="text-white font-extrabold text-lg">C</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Campus Connect</span>
        </div>

        {/* Main copy */}
        <div className="relative z-10 space-y-10">
          <div>
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight mb-4">
              Le réseau des<br />
              <span className="text-foreground/70">étudiants africains</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-sm">
              Rejoins une communauté de milliers d'étudiants francophones qui partagent, collaborent et progressent ensemble.
            </p>
          </div>

          <div className="space-y-5">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-5 h-5 text-white/80" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{title}</p>
                  <p className="text-muted-foreground text-xs mt-0.5 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer quote */}
        <div className="relative z-10">
          <p className="text-muted-foreground/70 text-xs">
            campus-connect-web-psi.vercel.app
          </p>
        </div>
      </div>

      {/* Right panel — full width on mobile */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-background">
        {/* Mobile logo */}
        <div className="lg:hidden flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25 mb-3">
            <span className="text-2xl font-extrabold text-white">C</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Campus Connect</h1>
          <p className="text-muted-foreground text-sm mt-1">Le réseau des étudiants africains</p>
        </div>

        <div className="w-full max-w-sm">
          <Card className="border-border/60 shadow-xl shadow-black/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-bold text-foreground">Connexion</CardTitle>
              <CardDescription>
                Accède à ton compte Campus Connect
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4 mt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Adresse email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                    className="h-10"
                    autoComplete="email"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Mot de passe</Label>
                    <span className="text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                      Mot de passe oublié ?
                    </span>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="h-10"
                    autoComplete="current-password"
                  />
                </div>

                {error && (
                  <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-violet-500/20 border-0"
                  size="default"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Connexion...
                    </>
                  ) : (
                    'Se connecter'
                  )}
                </Button>
              </form>

              <p className="text-sm text-center text-muted-foreground mt-5">
                Pas encore de compte ?{' '}
                <Link
                  href="/signup"
                  className="text-primary font-medium hover:underline underline-offset-4 transition-colors"
                >
                  Créer un compte
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
