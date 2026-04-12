import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import StudentOnboarding from '@/components/onboarding/StudentOnboarding'
import CompanyOnboarding from '@/components/onboarding/CompanyOnboarding'

export default async function OnboardingPage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Récupérer le rôle de l'utilisateur
  const { data: profile } = await supabase
    .from('users')
    .select('role, onboarding_completed')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect('/login')
  }

  if (profile.onboarding_completed) {
    redirect('/feed')
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C] flex items-center justify-center p-4 selection:bg-primary/30">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/20 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative w-full max-w-2xl z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Bienvenue sur Campus Connect 🎉
          </h1>
          <p className="text-blue-200/60 max-w-lg mx-auto">
            Configurons votre profil pour vous offrir la meilleure expérience possible sur le campus.
          </p>
        </div>

        {profile.role === 'company' ? (
          <CompanyOnboarding />
        ) : (
          <StudentOnboarding />
        )}
      </div>
    </div>
  )
}
