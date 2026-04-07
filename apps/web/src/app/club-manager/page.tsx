import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import ClubManagerClient from './ClubManagerClient'

export default async function ClubManagerPage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/club-manager')

  // Fetch clubs created by this user
  const { data: clubs } = await supabase
    .from('clubs')
    .select('id, name, university, description, avatar_url, status, created_at')
    .eq('created_by', user.id)
    .order('created_at', { ascending: false })

  return <ClubManagerClient clubs={clubs ?? []} userId={user.id} />
}
