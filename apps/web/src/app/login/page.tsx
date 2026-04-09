'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter, useSearchParams } from 'next/navigation'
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
import { BookOpen, Users, Trophy, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { Suspense } from 'react'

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
    description: "Connecte-toi avec des milliers d'étudiants à travers l'Afrique",
  },
  {
    icon: Trophy,
    title: 'Projets & Carrières',
    description: 'Expose tes projets et trouve des opportunités professionnelles',
  },
]

// Google SVG icon
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

function LoginContent() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  useEffect(() => {
    const err = searchParams.get('error')
    if (err === 'suspended') {
      setError("Votre compte a été suspendu. Veuillez contacter l'administration.")
    } else if (err === 'auth') {
      setError('Une erreur est survenue lors de la connexion. Veuillez réessayer.')
    }
  }, [searchParams])

  /* ── Email / Password login ── */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'Email ou mot de passe incorrect.'
          : authError.message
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
      setError("Votre compte a été suspendu. Veuillez contacter l'administration.")
      setLoading(false)
      return
    }

    router.push(profile?.role === 'admin' ? '/admin/dashboard' : '/feed')
  }

  /* ── Google OAuth login ── */
  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    setError(null)

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    })

    if (oauthError) {
      setError(oauthError.message)
      setGoogleLoading(false)
    }
    // If no error, Supabase redirects to Google — no further action needed
  }

  return (
    <div className="min-h-screen flex -mt-[var(--topbar-height)] md:mt-0 -mb-[var(--bottom-nav-height)] md:mb-0">

      {/* ── Left panel (desktop only) ── */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-800 overflow-hidden">
        {/* Background circles */}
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

        {/* Copy */}
        <div className="relative z-10 space-y-10">
          <div>
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight mb-4">
              Le réseau des<br />
              <span className="text-white/70">étudiants africains</span>
            </h1>
            <p className="text-white/60 text-lg leading-relaxed max-w-sm">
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
                  <p className="text-white/50 text-xs mt-0.5 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-white/40 text-xs">campus-connect-web-psi.vercel.app</p>
        </div>
      </div>

      {/* ── Right panel ── */}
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
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-foreground">Connexion</CardTitle>
              <CardDescription>Accède à ton compte Campus Connect</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">

              {/* ── Google OAuth button ── */}
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
                className="w-full h-11 gap-2.5 border-border/60 hover:bg-muted/50 transition-all duration-200 font-medium"
                aria-label="Se connecter avec Google"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                Continuer avec Google
              </Button>

              {/* ── Divider ── */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border/60" />
                <span className="text-xs text-muted-foreground font-medium px-1">ou</span>
                <div className="flex-1 h-px bg-border/60" />
              </div>

              {/* ── Email / Password form ── */}
              <form onSubmit={handleLogin} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Adresse email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                    className="h-11"
                    autoComplete="email"
                    inputMode="email"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Mot de passe</Label>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                      tabIndex={0}
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="h-11 pr-11"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="flex items-start gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-violet-500/20 border-0 transition-all duration-200"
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

              <p className="text-sm text-center text-muted-foreground pt-1">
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

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  )
}
