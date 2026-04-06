import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const { plan } = await request.json()

  const supabaseUser = await createClient()
  const { data: { user } } = await supabaseUser.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()

  await supabase.from('subscriptions').upsert({
    user_id:              user.id,
    plan,
    status:               'active',
    razorpay_order_id:    'sim_order',
    razorpay_payment_id:  'sim_payment',
    amount_pence:         plan === 'yearly' ? 4999 : 499,
    current_period_start: new Date().toISOString(),
    current_period_end:   new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    cancel_at_period_end: false,
  }, { onConflict: 'user_id' })

  await supabase
    .from('profiles')
    .update({ onboarding_done: true })
    .eq('id', user.id)

  return NextResponse.json({ success: true })
}