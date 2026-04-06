'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import './forgot.css'

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('')
  const [sent,    setSent]    = useState(false)
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
    setLoading(false)
    if (resetError) { setError(resetError.message); return }
    setSent(true)
  }

  return (
    <div className="fp-shell">
      <div className="fp-card">
        <Link href="/" className="fp-logo">
          <span className="fp-logo-mark">⬡</span>
          <span className="fp-logo-text">FAIRWAY</span>
        </Link>

        {sent ? (
          <div className="fp-success">
            <div className="fp-icon-ring">✉</div>
            <h2>Check your inbox</h2>
            <p>We sent a password reset link to <strong>{email}</strong>. It expires in 1 hour.</p>
            <Link href="/auth/login" className="fp-back-link">← Back to sign in</Link>
          </div>
        ) : (
          <>
            <div className="fp-heading">
              <h2>Reset your password</h2>
              <p>Enter your email and we&apos;ll send a reset link</p>
            </div>
            <form onSubmit={handleSubmit} className="fp-form">
              <div className="fp-field">
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
              {error && <div className="fp-error">{error}</div>}
              <button type="submit" className="fp-btn" disabled={loading}>
                {loading ? <span className="fp-spinner" /> : 'Send reset link'}
              </button>
            </form>
            <Link href="/auth/login" className="fp-back-link">← Back to sign in</Link>
          </>
        )}
      </div>
    </div>
  )
}