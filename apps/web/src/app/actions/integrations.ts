'use server'

import { Resend } from 'resend'
import { algoliasearch } from 'algoliasearch'
import { createClient } from '@supabase/supabase-js'

export async function checkIntegrationsStatus() {
  const hasResend = !!process.env.RESEND_API_KEY
  const hasAlgolia = !!(process.env.NEXT_PUBLIC_ALGOLIA_APP_ID && process.env.ALGOLIA_ADMIN_KEY)
  const hasSupabase = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  return {
    resend: hasResend,
    algolia: hasAlgolia,
    supabase: hasSupabase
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

    // On récupère les Projets
    const { data: projects } = await supabase.from('projects').select('id, title, description, skills')
    if (projects && projects.length > 0) {
      const algoliaProjects = projects.map(p => ({ ...p, objectID: p.id, type: 'project' }))
      await client.saveObjects({ indexName: 'projects', objects: algoliaProjects })
    }

    // On récupère les Étudiants (Users)
    const { data: users } = await supabase.from('users').select('id, full_name, role, university, field_of_study')
    if (users && users.length > 0) {
       const algoliaUsers = users.map(u => ({ ...u, objectID: u.id, name: u.full_name, type: 'user' }))
       await client.saveObjects({ indexName: 'users', objects: algoliaUsers })
    }

    // On récupère les Clubs (si la table existe, on attrape l'erreur si elle n'existe pas)
    try {
      const { data: clubs } = await supabase.from('clubs').select('id, name, description, university')
      if (clubs && clubs.length > 0) {
         const algoliaClubs = clubs.map(c => ({ ...c, objectID: c.id, type: 'club' }))
         await client.saveObjects({ indexName: 'clubs', objects: algoliaClubs })
      }
    } catch(e) { /* ignore si table club absente */ }

    // Succès
    return { success: true, message: 'Base de données synchronisée sur Algolia avec succès !' }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
