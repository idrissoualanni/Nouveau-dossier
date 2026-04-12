'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getSupabaseClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch (error) {}
        },
        remove(name: string, options: any) {
          try {
            cookieStore.delete({ name, ...options })
          } catch (error) {}
        },
      },
    }
  )
}

export async function submitStudentOnboarding(data: {
  university: string
  bio: string
  portfolioUrl?: string
  interests: string[]
}) {
  const supabase = await getSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Update profile
  const { error } = await supabase
    .from('users')
    .update({
      university: data.university,
      bio: data.bio,
      portfolio_url: data.portfolioUrl || null,
      onboarding_completed: true
    })
    .eq('id', user.id)

  if (error) {
    console.error('Error updating profile:', error)
    throw new Error('Failed to complete onboarding')
  }

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function submitCompanyOnboarding(data: {
  companyName: string
  sector: string
  website: string
  bio: string
}) {
  const supabase = await getSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Update original user account
  const { error: userError } = await supabase
    .from('users')
    .update({
      full_name: data.companyName, // Mettre à jour avec le nom commercial
      bio: data.bio,
      onboarding_completed: true
    })
    .eq('id', user.id)

  if (userError) throw new Error('Failed to complete onboarding')

  // Enregistrer ou lier dans la table companies 
  // (Optionnel pour ce parcours simplifié, pourrait être étendu à l'avenir)
  const { error: companyError } = await supabase
    .from('companies')
    .insert({
      name: data.companyName,
      sector: data.sector,
      email: user.email, // using user email
      verified: false
    })

  revalidatePath('/', 'layout')
  return { success: companyError ? false : true }
}
