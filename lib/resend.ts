import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY!)

export const FROM = 'Fairway Golf <onboarding@resend.dev>' // ← change to your verified domain

/** Generic send wrapper with error logging */
export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  const { data, error } = await resend.emails.send({
    from:    FROM,
    to,
    subject,
    html,
  })
  if (error) console.error('[Resend] send error:', error)
  return { data, error }
}