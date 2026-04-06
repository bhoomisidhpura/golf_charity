import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { razorpay, PLANS } from '@/lib/razorpay'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { plan } = await req.json()
    if (!plan || !PLANS[plan as keyof typeof PLANS]) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    const selectedPlan = PLANS[plan as keyof typeof PLANS]

    // Create a Razorpay order
    const order = await razorpay.orders.create({
      amount:   selectedPlan.amount,
      currency: selectedPlan.currency,
      receipt:  `rcpt_${user.id.slice(0, 16)}_${Date.now()}`,
      notes: {
        user_id: user.id,
        plan,
      },
    })

    return NextResponse.json({
      orderId:   order.id,
      amount:    order.amount,
      currency:  order.currency,
      keyId:     process.env.RAZORPAY_KEY_ID,
      plan,
    })
  } catch (err) {
    console.error('Razorpay order error:', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}