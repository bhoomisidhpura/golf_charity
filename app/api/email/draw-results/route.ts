import { NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { sendEmail } from '@/lib/resend'
import { winnerEmail, drawResultEmail } from '@/lib/email-templates'

type Winner = {
  user_id:            string
  match_type:         string
  prize_amount_pence: number
}

type Entrant = {
  id:        string
  full_name: string | null
}

type AuthUser = {
  id:     string
  email?: string
}

// POST /api/email/draw-results
// Body: { draw_id: string }
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { draw_id } = await req.json()
    if (!draw_id) return NextResponse.json({ error: 'draw_id required' }, { status: 400 })

    const admin = createAdminClient()

    const { data: draw } = await admin
      .from('draws')
      .select('title, draw_month')
      .eq('id', draw_id)
      .single()
    if (!draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 })

    const { data: winnersRaw } = await admin
      .from('winners')
      .select('user_id, match_type, prize_amount_pence')
      .eq('draw_id', draw_id)

    const winners: Winner[] = (winnersRaw ?? []) as Winner[]

    const { data: entrantsRaw } = await admin
      .from('profiles')
      .select('id, full_name')
      .not('id', 'is', null)

    const entrants: Entrant[] = (entrantsRaw ?? []) as Entrant[]

    const { data: authUsers } = await admin.auth.admin.listUsers()
    const emailMap = new Map<string, string>(
      (authUsers?.users ?? [])
        .map((u: AuthUser) => [u.id, u.email ?? ''] as [string, string])
        .filter(([, email]: [string, string]) => email !== '')
    )

    let sent = 0
    const nextDrawDate = 'next month'

    for (const entrant of entrants) {
      const email = emailMap.get(entrant.id)
      if (!email) continue
      const name = entrant.full_name?.split(' ')[0] ?? 'there'

      const win = winners.find((w: Winner) => w.user_id === entrant.id)

      if (win) {
        await sendEmail({
          to:      email,
          subject: `🏆 You won in ${draw.title}!`,
          html:    winnerEmail({
            name,
            matchType:   win.match_type,
            prizeAmount: `£${(win.prize_amount_pence / 100).toFixed(2)}`,
            drawTitle:   draw.title,
          }),
        })
      } else {
        await sendEmail({
          to:      email,
          subject: `Draw results: ${draw.title}`,
          html:    drawResultEmail({ name, drawTitle: draw.title, nextDrawDate }),
        })
      }
      sent++
    }

    return NextResponse.json({ success: true, emailsSent: sent })
  } catch (err) {
    console.error('draw-results email error:', err)
    return NextResponse.json({ error: 'Failed to send emails' }, { status: 500 })
  }
}