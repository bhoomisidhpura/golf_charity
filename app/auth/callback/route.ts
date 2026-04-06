import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)

  const code  = searchParams.get('code')
  const next  = searchParams.get('next')
  const type  = searchParams.get('type')   // 'recovery' for password reset
  const error = searchParams.get('error')

  if (error) {
    const msg = searchParams.get('error_description') || error
    return NextResponse.redirect(`${origin}/auth/error?message=${encodeURIComponent(msg)}`)
  }

  if (code) {
    const supabase = await createClient()
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      return NextResponse.redirect(
        `${origin}/auth/error?message=${encodeURIComponent(exchangeError.message)}`
      )
    }

    // Password recovery flow → send to reset page
    if (type === 'recovery' || next === '/auth/reset-password') {
      return NextResponse.redirect(`${origin}/auth/reset-password`)
    }

    // Normal email verification → onboarding (which starts Stripe checkout)
    return NextResponse.redirect(`${origin}/onboarding`)
  }

  return NextResponse.redirect(`${origin}/auth/error?message=missing_code`)
}