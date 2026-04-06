import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import crypto from 'crypto'

export async function POST(req: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      plan,
      user_id,
    } = await req.json()

    // 1. Verify signature
    const body      = razorpay_order_id + '|' + razorpay_payment_id
    const expected  = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex')

    if (expected !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // 2. Verify the calling user matches
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.id !== user_id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 3. Upsert subscription in Supabase (bypass RLS with admin client)
    const admin = createAdminClient()

    const now           = new Date()
    const periodEnd     = new Date(now)
    if (plan === 'yearly') {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1)
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1)
    }

    const amountPence = plan === 'yearly' ? 4999 : 499

    const { error } = await admin.from('subscriptions').upsert(
      {
        user_id,
        status:                 'active',
        plan,
        razorpay_order_id,
        razorpay_payment_id,
        amount_pence:           amountPence,
        current_period_start:   now.toISOString(),
        current_period_end:     periodEnd.toISOString(),
        cancel_at_period_end:   false,
        updated_at:             now.toISOString(),
      },
      { onConflict: 'user_id' }
    )

    if (error) {
      console.error('Supabase upsert error:', error)
      return NextResponse.json({ error: 'DB update failed' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Verify payment error:', err)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}