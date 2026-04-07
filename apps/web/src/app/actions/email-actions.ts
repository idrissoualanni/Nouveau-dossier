'use server'

import { Resend } from 'resend'

// Si la clé n'est pas configurée, les emails échouent silencieusement
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

// Adresse expéditeur — changer pour votre domaine vérifié sur resend.com/domains
// Exemple : 'Campus Connect <noreply@votre-domaine.com>'
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'Campus Connect <onboarding@resend.dev>'

interface SendEmailProps {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: SendEmailProps) {
  if (!resend) {
    console.warn('[Email] RESEND_API_KEY non configurée — email ignoré')
    return { success: false, error: 'Email service not configured' }
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject,
      html,
    })

    if (error) {
      // Ne pas faire crasher l'app si Resend échoue (quota, domaine non vérifié…)
      console.warn('[Email] Resend error (non-bloquant):', error)
      return { success: false, error }
    }

    return { success: true, data }
  } catch (err) {
    console.warn('[Email] Erreur inattendue (non-bloquant):', err)
    return { success: false, error: err }
  }
}

/**
 * Template pour nouveau message
 */
export async function notifyNewMessage(receiverEmail: string, senderName: string, messageContent: string) {
  return sendEmail({
    to: receiverEmail,
    subject: `Nouveau message de ${senderName} sur CampusConnect`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #6366f1;">Nouveau Message !</h2>
        <p>Bonjour,</p>
        <p><strong>${senderName}</strong> vous a envoyé un message sur CampusConnect :</p>
        <blockquote style="background: #f9fafb; padding: 15px; border-left: 4px solid #6366f1; font-style: italic;">
          "${messageContent}"
        </blockquote>
        <p style="margin-top: 20px;">
          <a href="https://campus-connect-web-psi.vercel.app/messages" style="background: #6366f1; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Répondre sur le Campus
          </a>
        </p>
        <hr style="margin: 30px 0; border: 0; border-top: 1px solid #eee;" />
        <p style="font-size: 12px; color: #9ca3af;">Vous recevez cet email car vous êtes inscrit sur CampusConnect. Vous pouvez désactiver ces notifications dans vos paramètres.</p>
      </div>
    `
  })
}

/**
 * Template pour mise à jour de candidature
 */
export async function notifyApplicationUpdate(studentEmail: string, companyName: string, status: string, jobTitle: string) {
  const isAccepted = status === 'accepted'
  return sendEmail({
    to: studentEmail,
    subject: isAccepted ? `Félicitations ! Votre candidature chez ${companyName}` : `Mise à jour de votre candidature chez ${companyName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: ${isAccepted ? '#10b981' : '#6366f1'};">${isAccepted ? 'Excellente nouvelle !' : 'Mise à jour de votre dossier'}</h2>
        <p>Bonjour,</p>
        <p>L'entreprise <strong>${companyName}</strong> a rendu une décision concernant votre candidature pour le poste de <strong>${jobTitle}</strong> :</p>
        <div style="padding: 15px; background: ${isAccepted ? '#ecfdf5' : '#f9fafb'}; border-radius: 8px; font-weight: bold; text-align: center; font-size: 18px; color: ${isAccepted ? '#059669' : '#1f2937'};">
          STATUT : ${isAccepted ? 'ACCEPTÉE' : 'REFUSÉE'}
        </div>
        <p style="margin-top: 20px;">
          ${isAccepted ? "Félicitations ! L'entreprise va prendre contact avec vous très prochainement pour la suite du processus." : "Nous vous remercions de l'intérêt porté à cette offre. Ne vous découragez pas, d'autres opportunités vous attendent sur CampusConnect !"}
        </p>
        <p style="margin-top: 20px;">
          <a href="https://campus-connect-web-psi.vercel.app/careers" style="background: #6366f1; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Voir mes candidatures
          </a>
        </p>
      </div>
    `
  })
}
