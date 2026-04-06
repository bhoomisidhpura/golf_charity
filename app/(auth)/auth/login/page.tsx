'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import './login.css'

function LoginInner() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const redirectTo   = searchParams.get('redirectTo') || '/dashboard'

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) { setError(authError.message); setLoading(false); return }
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="brand-content">
          <div className="brand-tag">Golf · Charity · Draws</div>
          <h1 className="brand-headline">Play with<br /><em>purpose.</em></h1>
          <p className="brand-sub">Every score entered. Every subscription paid.<br />A portion goes to the charity you believe in.</p>
          <div className="brand-stats">
            <div className="stat"><span className="stat-num">£40K+</span><span className="stat-label">Donated to date</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">2,400</span><span className="stat-label">Active members</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">12</span><span className="stat-label">Charities supported</span></div>
          </div>
        </div>
        <div className="brand-orb brand-orb-1" />
        <div className="brand-orb brand-orb-2" />
        <div className="brand-grid" />
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <Link href="/" className="auth-logo">
            <span className="logo-mark">⬡</span>
            <span className="logo-text">FAIRWAY</span>
          </Link>
          <div className="auth-heading">
            <h2>Welcome back</h2>
            <p>Sign in to your account</p>
          </div>
          <form onSubmit={handleLogin} className="auth-form">
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="field">
              <div className="field-header">
                <label htmlFor="password">Password</label>
                <Link href="/auth/forgot-password" className="forgot-link">Forgot password?</Link>
              </div>
              <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {error && <div className="auth-error">{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Sign in'}
            </button>
          </form>
          <p className="auth-switch">Don&apos;t have an account?{' '}<Link href="/auth/signup">Join Fairway</Link></p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#0c0c0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'rgba(240,237,230,.4)', fontFamily: 'sans-serif' }}>Loading…</span>
      </div>
    }>
      <LoginInner />
    </Suspense>
  )
}