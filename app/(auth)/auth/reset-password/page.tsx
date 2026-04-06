'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import '../forgot-password/forgot.css'

function getStrength(pw: string): number {
  let score = 0
  if (pw.length >= 8)  score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++
  return Math.max(1, score)
}
function getStrengthLabel(pw: string): string {
  return ['', 'Weak', 'Fair', 'Good', 'Strong'][getStrength(pw)]
}

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [ready,    setReady]    = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setReady(true)
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (password !== confirm)  { setError('Passwords do not match.'); return }
    setLoading(true)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (updateError) { setError(updateError.message); return }
    router.push('/dashboard')
  }

  return (
    <div className="rp-shell">
      <div className="rp-card">
        <Link href="/" className="rp-logo">
          <span className="rp-logo-mark">⬡</span>
          <span className="rp-logo-text">FAIRWAY</span>
        </Link>

        {!ready ? (
          <div className="rp-waiting">
            <div className="rp-spinner-lg" />
            <p>Verifying your reset link…</p>
          </div>
        ) : (
          <>
            <div className="rp-heading">
              <h2>Set new password</h2>
              <p>Choose a strong password for your account</p>
            </div>
            <form onSubmit={handleSubmit} className="rp-form">
              <div className="rp-field">
                <label>New password</label>
                <input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters" />
              </div>
              <div className="rp-field">
                <label>Confirm password</label>
                <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat your new password" />
              </div>
              {password.length > 0 && (
                <div className="rp-strength">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`rp-bar${getStrength(password) >= i ? ` s${getStrength(password)}` : ''}`} />
                  ))}
                  <span className="rp-strength-label">{getStrengthLabel(password)}</span>
                </div>
              )}
              {error && <div className="rp-error">{error}</div>}
              <button type="submit" className="rp-btn" disabled={loading}>
                {loading ? <span className="rp-spinner" /> : 'Update password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}