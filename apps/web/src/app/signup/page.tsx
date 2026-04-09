'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  GraduationCap,
  Building,
  Eye,
  EyeOff,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  CheckCircle2,
  Loader2,
  BookOpen,
  Users,
  Trophy,
  AlertCircle,
} from 'lucide-react'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

export const dynamic = 'force-dynamic'

type AccountType = 'student' | 'company'

const WEAK_PASSWORDS = [
  '123456', '12345678', 'password', '123456789', 'azerty', 'qwerty',
  '111111', 'abc123', 'motdepasse', 'iloveyou', 'admin', '000000',
]

interface PasswordStrength {
  score: number
  label: string
  color: string
  bgColor: string
  checks: { label: string; passed: boolean }[]
}

function analyzePassword(password: string): PasswordStrength {
  const checks = [
    { label: '8 caractères minimum', passed: password.length >= 8 },
    { label: 'Une majuscule', passed: /[A-Z]/.test(password) },
    { label: 'Un chiffre', passed: /[0-9]/.test(password) },
    { label: 'Un caractère spécial', passed: /[^A-Za-z0-9]/.test(password) },
  ]
  const isCommon = WEAK_PASSWORDS.includes(password.toLowerCase())
  const score = isCommon ? 0 : checks.filter((c) => c.passed).length

  const levels = [
    { label: 'Très faible', color: 'text-red-500', bgColor: 'bg-red-500' },
    { label: 'Faible', color: 'text-orange-500', bgColor: 'bg-orange-500' },
    { label: 'Moyen', color: 'text-amber-400', bgColor: 'bg-amber-400' },
    { label: 'Fort', color: 'text-emerald-500', bgColor: 'bg-emerald-500' },
    { label: 'Très fort', color: 'text-emerald-500', bgColor: 'bg-emerald-500' },
  ]

  return { score, checks, ...levels[score] }
}

const features = [
  { icon: BookOpen, title: 'Partage de savoirs', description: 'Documents, cours et ressources partagés' },
  { icon: Users, title: 'Réseau étudiant', description: 'Des milliers d\'étudiants à travers l\'Afrique' },
  { icon: Trophy, title: 'Projets & Carrières', description: 'Expose tes projets, trouve des opportunités' },
]

export default function SignUpPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [university, setUniversity] = useState('')
  const [accountType, setAccountType] = useState<AccountType>('student')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const supabase = createClient()

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true)
    setError(null)

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: 'select_account' },
      },
    })

    if (oauthError) {
      setError(oauthError.message)
      setGoogleLoading(false)
    }
  }

  const passwordStrength = useMemo(() => analyzePassword(password), [password])
  const isPasswordVisible = password.length > 0

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      setLoading(false)
      return
    }
    if (WEAK_PASSWORDS.includes(password.toLowerCase())) {
      setError('Ce mot de passe est trop courant. Choisissez-en un plus original.')
      setLoading(false)
      return
    }
    if (passwordStrength.score < 2) {
      setError('Le mot de passe est trop faible. Ajoutez des chiffres, majuscules ou caractères spéciaux.')
      setLoading(false)
      return
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: accountType,
          university: accountType === 'student' ? university : undefined,
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  const StrengthIcon =
    passwordStrength.score >= 3 ? ShieldCheck
    : passwordStrength.score >= 2 ? ShieldAlert
    : ShieldX

  return (
    <div className="min-h-screen flex -mt-[var(--topbar-height)] md:mt-0 -mb-[var(--bottom-nav-height)] md:mb-0">
      {/* Left panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-800 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          <div className="absolute -top-24 -left-24 w-[500px] h-[500px] rounded-full bg-white/5" />
          <div className="absolute top-1/3 -right-32 w-[400px] h-[400px] rounded-full bg-white/5" />
          <div className="absolute -bottom-20 left-1/4 w-[350px] h-[350px] rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full border border-white/5" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center">
            <span className="text-white font-extrabold text-lg">C</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Campus Connect</span>
        </div>

        <div className="relative z-10 space-y-10">
          <div>
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight mb-4">
              Rejoins la<br />
              <span className="text-foreground/70">communauté</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-sm">
              Crée ton compte et accède à tout l'écosystème Campus Connect — projets, clubs, documents et opportunités.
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

        <div className="relative z-10">
          <p className="text-muted-foreground/70 text-xs">campus-connect-web-psi.vercel.app</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-background overflow-y-auto">
        {/* Mobile logo */}
        <div className="lg:hidden flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25 mb-3">
            <span className="text-2xl font-extrabold text-white">C</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Campus Connect</h1>
          <p className="text-muted-foreground text-sm mt-1">Crée ton compte</p>
        </div>

        <div className="w-full max-w-sm">
          {success ? (
            <Card className="border-border/60 shadow-xl shadow-black/10 text-center">
              <CardContent className="pt-8 pb-8 flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground mb-1">Compte créé !</h2>
                  <p className="text-muted-foreground text-sm">
                    {accountType === 'company'
                      ? 'Un administrateur va vérifier vos informations avant activation.'
                      : 'Vérifiez votre boîte email pour confirmer votre inscription.'}
                  </p>
                </div>
                <Link
                  href="/login"
                  className={cn(buttonVariants(), 'w-full h-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 font-semibold justify-center')}
                >
                  Aller a la connexion
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/60 shadow-xl shadow-black/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold text-foreground">Créer un compte</CardTitle>
                <CardDescription>Rejoignez la communauté Campus Connect</CardDescription>
              </CardHeader>

              <CardContent>
                {/* Google OAuth */}
                <div className="mt-2 mb-5 space-y-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleSignUp}
                    disabled={googleLoading || loading}
                    className="w-full h-11 gap-2.5 border-border/60 hover:bg-muted/50 transition-all duration-200 font-medium"
                    aria-label="S'inscrire avec Google"
                  >
                    {googleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <GoogleIcon />
                    )}
                    Continuer avec Google
                  </Button>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-border/60" />
                    <span className="text-xs text-muted-foreground font-medium px-1">ou</span>
                    <div className="flex-1 h-px bg-border/60" />
                  </div>
                </div>

                {/* Account type selector */}
                <div className="flex gap-2 mb-5">
                  <button
                    type="button"
                    onClick={() => setAccountType('student')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all border ${
                      accountType === 'student'
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-muted/50 border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    Étudiant
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('company')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all border ${
                      accountType === 'company'
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-muted/50 border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    Entreprise
                  </button>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="full_name">
                      {accountType === 'company' ? "Nom de l'entreprise" : 'Nom complet'}
                    </Label>
                    <Input
                      id="full_name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={accountType === 'company' ? 'Ma Startup SAS' : 'Prénom Nom'}
                      required
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email">Adresse email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com"
                      required
                      className="h-11"
                      autoComplete="email"
                    />
                  </div>

                  {accountType === 'student' && (
                    <div className="space-y-1.5">
                      <Label htmlFor="university">Université</Label>
                      <Input
                        id="university"
                        type="text"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="Université Cheikh Anta Diop"
                        className="h-11"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password">Mot de passe</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={8}
                        className="h-10 pr-10"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {isPasswordVisible && (
                      <div className="mt-2 space-y-2">
                        <div className="flex gap-1">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                                i < passwordStrength.score ? passwordStrength.bgColor : 'bg-muted'
                              }`}
                            />
                          ))}
                        </div>
                        <div className={`flex items-center gap-1.5 text-xs font-semibold ${passwordStrength.color}`}>
                          <StrengthIcon className="w-3.5 h-3.5" />
                          {passwordStrength.label}
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          {passwordStrength.checks.map((check, i) => (
                            <div
                              key={i}
                              className={`flex items-center gap-1.5 text-[11px] ${
                                check.passed ? 'text-emerald-500' : 'text-muted-foreground'
                              }`}
                            >
                              <div
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  check.passed ? 'bg-emerald-500' : 'bg-muted-foreground/30'
                                }`}
                              />
                              {check.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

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
                    disabled={loading}
                    className="w-full h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-violet-500/20 border-0"
                    size="default"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Création...
                      </>
                    ) : (
                      'Créer mon compte'
                    )}
                  </Button>
                </form>

                <p className="text-sm text-center text-muted-foreground mt-5">
                  Déjà un compte ?{' '}
                  <Link
                    href="/login"
                    className="text-primary font-medium hover:underline underline-offset-4 transition-colors"
                  >
                    Se connecter
                  </Link>
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
