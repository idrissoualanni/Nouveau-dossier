import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/feed'

  if (code) {
    const cookieStore = await cookies()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          },
        },
      }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Check if user is suspended
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from('users')
          .select('role, is_suspended')
          .eq('id', user.id)
          .single()

        if (profile?.is_suspended) {
          await supabase.auth.signOut()
          return NextResponse.redirect(`${origin}/login?error=suspended`)
        }

        // Sync role from auth metadata (needed for Google OAuth where trigger may default to 'student')
        const metaRole = user.user_metadata?.role
        if (metaRole && metaRole !== 'student' && profile?.role === 'student') {
          await supabase.from('users').update({ role: metaRole }).eq('id', user.id)
        }

        const effectiveRole = metaRole && metaRole !== 'student' && profile?.role === 'student' ? metaRole : profile?.role
        const redirectTo = effectiveRole === 'admin' ? '/admin/dashboard' : next
        return NextResponse.redirect(`${origin}${redirectTo}`)
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`)
}
