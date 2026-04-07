'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { GraduationCap, Building, Eye, EyeOff, ShieldCheck, ShieldAlert, ShieldX, CheckCircle2 } from 'lucide-react'

type AccountType = 'student' | 'company'

// 🔒 Sentinel : Mots de passe les plus courants à bloquer
const WEAK_PASSWORDS = [
  '123456', '12345678', 'password', '123456789', 'azerty', 'qwerty',
  '111111', 'abc123', 'motdepasse', 'iloveyou', 'admin', '000000'
]

interface PasswordStrength {
  score: number        // 0-4
  label: string
  color: string
  bgColor: string
  checks: { label: string; passed: boolean }[]
}

function analyzePassword(password: string): PasswordStrength {
  const checks = [
    { label: '8 caractères minimum', passed: password.length >= 8 },
    { label: 'Une lettre majuscule', passed: /[A-Z]/.test(password) },
    { label: 'Un chiffre', passed: /[0-9]/.test(password) },
    { label: 'Un caractère spécial (!@#...)', passed: /[^A-Za-z0-9]/.test(password) },
  ]
  
  const isCommon = WEAK_PASSWORDS.includes(password.toLowerCase())
  const score = isCommon ? 0 : checks.filter(c => c.passed).length

  const levels = [
    { label: 'Très faible', color: 'text-red-500', bgColor: 'bg-red-500' },
    { label: 'Faible', color: 'text-orange-500', bgColor: 'bg-orange-500' },
    { label: 'Moyen', color: 'text-amber-400', bgColor: 'bg-amber-400' },
    { label: 'Fort', color: 'text-emerald-400', bgColor: 'bg-emerald-400' },
    { label: 'Très fort', color: 'text-emerald-400', bgColor: 'bg-emerald-400' },
  ]

  return { score, checks, ...levels[score] }
}

export default function SignUpForm() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [university, setUniversity] = useState('')
  const [accountType, setAccountType] = useState<AccountType>('student')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const passwordStrength = useMemo(() => analyzePassword(password), [password])
  const isPasswordVisible = password.length > 0

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // 🔒 Sentinel : Validations de sécurité côté client
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      setLoading(false)
      return
    }

    if (WEAK_PASSWORDS.includes(password.toLowerCase())) {
      setError('Ce mot de passe est trop courant et facilement devinable. Choisissez-en un plus original.')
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

  if (success) {
    return (
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Compte créé !</h2>
        <p className="text-blue-200/60 mb-6">
          {accountType === 'company'
            ? 'Votre compte entreprise a été créé. Un administrateur va vérifier vos informations avant activation.'
            : 'Vérifiez votre boîte email pour confirmer votre inscription.'}
        </p>
        <Link
          href="/login"
          className="inline-block py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:from-primary/90 hover:to-indigo-500 transition-all duration-200 shadow-lg shadow-primary/25"
        >
          Aller à la connexion
        </Link>
      </div>
    )
  }

  const StrengthIcon = passwordStrength.score >= 3 ? ShieldCheck : passwordStrength.score >= 2 ? ShieldAlert : ShieldX

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
      {/* Account type selector */}
      <div className="flex gap-3 mb-6">
        <button
          type="button"
          onClick={() => setAccountType('student')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 ${
            accountType === 'student'
              ? 'bg-primary/20 border border-primary/30 text-blue-300'
              : 'bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground/70'
          }`}
        >
          <GraduationCap className="w-4 h-4" /> Étudiant
        </button>
        <button
          type="button"
          onClick={() => setAccountType('company')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 ${
            accountType === 'company'
              ? 'bg-primary/20 border border-primary/30 text-blue-300'
              : 'bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground/70'
          }`}
        >
          <Building className="w-4 h-4" /> Entreprise
        </button>
      </div>

      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-blue-200/80 mb-1.5">
            {accountType === 'company' ? "Nom de l'entreprise" : 'Nom complet'}
          </label>
          <input
            id="full_name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={accountType === 'company' ? 'Ma Startup SAS' : 'Prénom Nom'}
            required
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-200"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-sm font-medium text-blue-200/80 mb-1.5">
            Adresse email
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            required
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-200"
          />
        </div>

        {accountType === 'student' && (
          <div>
            <label htmlFor="university" className="block text-sm font-medium text-blue-200/80 mb-1.5">
              Université
            </label>
            <input
              id="university"
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Université Cheikh Anta Diop"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-200"
            />
          </div>
        )}

        {/* Password with strength indicator */}
        <div>
          <label htmlFor="signup-password" className="block text-sm font-medium text-blue-200/80 mb-1.5">
            Mot de passe
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
              className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-200"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/70 hover:text-muted-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* 🔒 Sentinel : Indicateur de force du mot de passe */}
          {isPasswordVisible && (
            <div className="mt-3 space-y-2">
              {/* Barre de force */}
              <div className="flex gap-1">
                {[0, 1, 2, 3].map(i => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      i < passwordStrength.score ? passwordStrength.bgColor : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>

              {/* Label + icône */}
              <div className={`flex items-center gap-1.5 text-xs font-bold ${passwordStrength.color}`}>
                <StrengthIcon className="w-3.5 h-3.5" />
                {passwordStrength.label}
              </div>

              {/* Checklist */}
              <div className="grid grid-cols-2 gap-1 pt-1">
                {passwordStrength.checks.map((check, i) => (
                  <div key={i} className={`flex items-center gap-1.5 text-[11px] font-medium ${
                    check.passed ? 'text-emerald-400' : 'text-muted-foreground/70'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      check.passed ? 'bg-emerald-400' : 'bg-white/20'
                    }`} />
                    {check.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-xl px-4 py-3 flex items-start gap-2">
            <ShieldX className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-indigo-600 text-white font-semibold hover:from-primary/90 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-primary/25"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Création...
            </span>
          ) : (
            'Créer mon compte'
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-blue-200/50">
          Déjà un compte ?{' '}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
