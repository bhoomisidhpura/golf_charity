import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import crypto from 'crypto'

export async function POST(req: Request) {
  try {
    const rawBody  = await req.text()
    const signature = req.headers.get('x-razorpay-signature') ?? ''

    // Verify webhook signature
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(rawBody)
      .digest('hex')

    if (expected !== signature) {
      console.warn('Razorpay webhook: invalid signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const event = JSON.parse(rawBody)
    const admin  = createAdminClient()

    switch (event.event) {
      case 'payment.captured': {
        const payment = event.payload.payment.entity
        const userId  = payment.notes?.user_id
        const plan    = payment.notes?.plan
        if (!userId) break

        const now       = new Date()
        const periodEnd = new Date(now)
        plan === 'yearly'
          ? periodEnd.setFullYear(periodEnd.getFullYear() + 1)
          : periodEnd.setMonth(periodEnd.getMonth() + 1)

        await admin.from('subscriptions').upsert(
          {
            user_id:              userId,
            status:               'active',
            plan:                 plan ?? 'monthly',
            razorpay_payment_id:  payment.id,
            amount_pence:         payment.amount,
            current_period_start: now.toISOString(),
            current_period_end:   periodEnd.toISOString(),
            cancel_at_period_end: false,
            updated_at:           now.toISOString(),
          },
          { onConflict: 'user_id' }
        )
        break
      }

      case 'payment.failed': {
        const payment = event.payload.payment.entity
        const userId  = payment.notes?.user_id
        if (!userId) break

        await admin
          .from('subscriptions')
          .update({ status: 'past_due', updated_at: new Date().toISOString() })
          .eq('user_id', userId)
        break
      }

      case 'subscription.cancelled': {
        const sub    = event.payload.subscription.entity
        const userId = sub.notes?.user_id
        if (!userId) break

        await admin
          .from('subscriptions')
          .update({ status: 'cancelled', cancel_at_period_end: true, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
        break
      }

      default:
        // Unhandled event — ignore
        break
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err)
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 })
  }
}