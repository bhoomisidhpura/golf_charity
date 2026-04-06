'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

/**
 * /onboarding
 * Reached after email verification (auth callback → /onboarding).
 * Reads signup intent from sessionStorage, then hits our Stripe checkout API.
 * Shows a loading state while redirecting to Stripe.
 */
export default function OnboardingPage() {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    async function startCheckout() {
      // Read intent saved during signup (step 2 of signup flow)
      const plan        = sessionStorage.getItem('signup_plan')        || 'monthly'
      const charitySlug = sessionStorage.getItem('signup_charity')     || ''
      const charityPct  = sessionStorage.getItem('signup_charity_pct') || '10'

      // Persist charity preference to profile before Stripe redirect
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) { router.push('/auth/login'); return }

      // Look up charity id from slug
      if (charitySlug) {
        const { data: charity } = await supabase
          .from('charities')
          .select('id')
          .eq('slug', charitySlug)
          .single()

        if (charity) {
          await supabase
            .from('profiles')
            .update({
              charity_id: charity.id,
              charity_pct: Number(charityPct),
              onboarding_done: false, // will be true after Stripe webhook confirms
            })
            .eq('id', user.id)
        }
      }

      // Create Stripe Checkout Session
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setErrorMsg(body.error || 'Failed to start checkout. Please try again.')
        setStatus('error')
        return
      }

      const { url } = await res.json()
      // Clear session storage then redirect to Stripe
      sessionStorage.removeItem('signup_plan')
      sessionStorage.removeItem('signup_charity')
      sessionStorage.removeItem('signup_charity_pct')
      window.location.href = url
    }

    startCheckout()
  }, [router])

  return (
    <div className="shell">
      {status === 'loading' && (
        <div className="state">
          <div className="spinner" />
          <h2>Setting up your account…</h2>
          <p>You'll be redirected to our secure payment page in a moment.</p>
        </div>
      )}
      {status === 'error' && (
        <div className="state">
          <div className="icon-err">!</div>
          <h2>Something went wrong</h2>
          <p>{errorMsg}</p>
          <button className="retry-btn" onClick={() => { setStatus('loading'); window.location.reload() }}>
            Try again
          </button>
        </div>
      )}

      <style jsx>{`
        .shell {
          min-height: 100vh; display: flex; align-items: center; justify-content: center;
          background: #0c0c0c; font-family: 'DM Sans', sans-serif; padding: 24px;
        }
        .state { text-align: center; max-width: 340px; }
        .spinner {
          width: 44px; height: 44px;
          border: 2px solid rgba(92,255,160,.15); border-top-color: #5cffa0;
          border-radius: 50%; animation: spin 1s linear infinite;
          margin: 0 auto 28px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .icon-err {
          width: 52px; height: 52px; border-radius: 50%;
          background: rgba(226,75,74,.1); border: 1px solid rgba(226,75,74,.25);
          color: #E24B4A; font-size: 22px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 24px;
        }
        h2 {
          font-family: 'Playfair Display', serif; font-size: 24px;
          font-weight: 700; color: #f0ede6; margin: 0 0 10px;
        }
        p { font-size: 14px; color: rgba(240,237,230,.45); line-height: 1.6; margin: 0 0 24px; }
        .retry-btn {
          background: #5cffa0; color: #0c0c0c; border: none; border-radius: 9px;
          padding: 12px 28px; font-size: 14px; font-weight: 700;
          font-family: 'DM Sans', sans-serif; cursor: pointer;
        }
      `}</style>
    </div>
  )
}