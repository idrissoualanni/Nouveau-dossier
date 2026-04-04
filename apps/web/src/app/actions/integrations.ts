'use server'

import { Resend } from 'resend'
import { algoliasearch } from 'algoliasearch'
import { createClient } from '@supabase/supabase-js'

export async function checkIntegrationsStatus() {
  const hasResend = !!process.env.RESEND_API_KEY
  const hasAlgolia = !!(process.env.NEXT_PUBLIC_ALGOLIA_APP_ID && process.env.ALGOLIA_ADMIN_KEY)
  const hasSupabase = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  const hasPostHog = !!process.env.NEXT_PUBLIC_POSTHOG_KEY

  return {
    resend: hasResend,
    algolia: hasAlgolia,
    supabase: hasSupabase,
    posthog: hasPostHog
  }
}

export async function testResendEmail(email: string) {
  try {
    if (!process.env.RESEND_API_KEY) throw new Error('Clé API Resend manquante')
    const resend = new Resend(process.env.RESEND_API_KEY)
    
    // Attempt to send a test email. Note: by default Resend sandbox limits allowed recipients
    const { data, error } = await resend.emails.send({
      from: 'Campus Connect <onboarding@resend.dev>',
      to: [email],
      subject: 'Test Intégration API - Campus Connect',
      html: '<p>Ceci est un test pour valider l\'intégration de la clé API Resend sur le dashboard admin !</p>'
    })

    if (error) {
       console.error(error)
       return { success: false, error: error.message }
    }
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function syncAlgolia() {
  try {
    if (!process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || !process.env.ALGOLIA_ADMIN_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      throw new Error('Clés Algolia ou Supabase manquantes')
    }

    // Initialize Algolia client (v5 format)
    const client = algoliasearch(
      process.env.NEXT_PUBLIC_ALGOLIA_APP_ID, 
      process.env.ALGOLIA_ADMIN_KEY
    )

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    let allObjects: any[] = []

    // Récupérer les Projets
    const { data: projects } = await supabase.from('projects').select('id, title, description, skills')
    if (projects) {
      allObjects = [...allObjects, ...projects.map(p => ({ ...p, objectID: `project-${p.id}`, type: 'project' }))]
    }

    // Récupérer les Étudiants
    const { data: users } = await supabase.from('users').select('id, full_name, university, field_of_study')
    if (users) {
      allObjects = [...allObjects, ...users.map(u => ({ ...u, objectID: `user-${u.id}`, name: u.full_name, type: 'user' }))]
    }

    // Récupérer les Clubs
    try {
      const { data: clubs } = await supabase.from('clubs').select('id, name, description, university')
      if (clubs) {
        allObjects = [...allObjects, ...clubs.map(c => ({ ...c, objectID: `club-${c.id}`, type: 'club' }))]
      }
    } catch(e) {}

    // Envoi groupé vers l'index unique 'campus'
    if (allObjects.length > 0) {
      await client.saveObjects({ 
        indexName: 'campus', 
        objects: allObjects 
      })
    }

    return { success: true, message: `Synchronisation réussie (${allObjects.length} éléments dans l'index 'campus') !` }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
