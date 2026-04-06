'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import './signup.css'

type Step = 'account' | 'plan' | 'charity'

const PLANS = [
  { id: 'monthly', label: 'Monthly', price: '₹4.99',  per: '/month', desc: 'Billed every month. Cancel anytime.', badge: null },
  { id: 'yearly',  label: 'Annual',  price: '₹49.99', per: '/year',  desc: 'Save 17% vs monthly. Billed once a year.', badge: 'Best value' },
]

const CHARITIES = [
  { id: 'golf-foundation',          name: 'Golf Foundation',          tag: 'Youth sport' },
  { id: 'macmillan-cancer-support', name: 'Macmillan Cancer Support', tag: 'Health'      },
  { id: 'help-for-heroes',          name: 'Help for Heroes',          tag: 'Veterans'    },
  { id: 'alzheimers-society',       name: "Alzheimer's Society",      tag: 'Health'      },
  { id: 'unicef-uk',                name: 'UNICEF UK',                tag: 'Children'    },
]

export default function SignupPage() {
  const router = useRouter()
  const [step,       setStep]       = useState<Step>('account')
  const [fullName,   setFullName]   = useState('')
  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [plan,       setPlan]       = useState('yearly')
  const [charity,    setCharity]    = useState('')
  const [charityPct, setCharityPct] = useState(10)
  const [error,      setError]      = useState('')
  const [loading,    setLoading]    = useState(false)

  const stepIndex = { account: 0, plan: 1, charity: 2 }[step]

  function handleAccountNext(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setError('')
    setStep('plan')
  }

  async function handleFinalSubmit() {
    if (loading) return
    if (!charity) { setError('Please select a charity.'); return }
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: signUpError } = await supabase.auth.signUp({
      email, password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (signUpError) { setError(signUpError.message); setLoading(false); return }
    sessionStorage.setItem('signup_plan',        plan)
    sessionStorage.setItem('signup_charity',     charity)
    sessionStorage.setItem('signup_charity_pct', String(charityPct))
    router.push('/onboarding')
  }

  return (
    <div className="su-shell">
      <div className="su-brand">
        <div className="su-brand-content">
          <div className="su-brand-tag">Join 2,400+ members</div>
          <h1 className="su-brand-headline">Score big.<br />Give <em>bigger.</em></h1>
          <p className="su-brand-sub">Track your game, enter monthly draws,<br />and fund charities you care about.</p>
          <ul className="su-perks">
            {['Monthly prize draws with real cash prizes',
              'Track your last 5 Stableford scores',
              'Automatic donation to your chosen charity',
              'Cancel or change plan anytime'].map(p => (
              <li key={p}><span className="su-perk-dot" />{p}</li>
            ))}
          </ul>
        </div>
        <div className="su-orb su-orb-1" /><div className="su-orb su-orb-2" /><div className="su-grid" />
      </div>

      <div className="su-panel">
        <div className="su-inner">
          <Link href="/" className="su-logo">
            <span className="su-logo-mark">⬡</span>
            <span className="su-logo-text">FAIRWAY</span>
          </Link>

          <div className="su-steps">
            {(['account', 'plan', 'charity'] as Step[]).map((s, i) => (
              <div key={s} className={`su-step-item${i <= stepIndex ? ' active' : ''}`}>
                <div className="su-step-dot">{i < stepIndex ? '✓' : i + 1}</div>
                <span className="su-step-label">{s === 'account' ? 'Account' : s === 'plan' ? 'Plan' : 'Charity'}</span>
                {i < 2 && <div className="su-step-line" />}
              </div>
            ))}
          </div>

          {step === 'account' && (
            <>
              <div className="su-heading"><h2>Create your account</h2><p>Fill in your details to get started</p></div>
              <form onSubmit={handleAccountNext} className="su-form">
                <div className="su-field"><label>Full name</label><input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Jamie McGregor" /></div>
                <div className="su-field"><label>Email address</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></div>
                <div className="su-field"><label>Password</label><input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters" /></div>
                {error && <div className="su-error">{error}</div>}
                <button type="submit" className="su-btn-primary">Continue →</button>
              </form>
            </>
          )}

          {step === 'plan' && (
            <>
              <div className="su-heading"><h2>Choose your plan</h2><p>A portion of every subscription funds the prize pool and your charity</p></div>
              <div className="su-plan-grid">
                {PLANS.map(p => (
                  <button key={p.id} type="button" className={`su-plan-card${plan === p.id ? ' selected' : ''}`} onClick={() => setPlan(p.id)}>
                    {p.badge && <div className="su-plan-badge">{p.badge}</div>}
                    <div className="su-plan-name">{p.label}</div>
                    <div className="su-plan-price"><span className="su-plan-amount">{p.price}</span><span className="su-plan-per">{p.per}</span></div>
                    <div className="su-plan-desc">{p.desc}</div>
                    <div className={`su-plan-check${plan === p.id ? ' visible' : ''}`}>✓</div>
                  </button>
                ))}
              </div>
              <p className="su-plan-note">40% of each subscription contributes to the monthly draw prize pool.</p>
              <div className="su-btn-row">
                <button type="button" className="su-btn-secondary" onClick={() => setStep('account')}>Back</button>
                <button type="button" className="su-btn-primary" onClick={() => setStep('charity')}>Continue →</button>
              </div>
            </>
          )}

          {step === 'charity' && (
            <>
              <div className="su-heading"><h2>Pick your charity</h2><p>At least 10% of your subscription will go to this cause every month</p></div>
              <div className="su-charity-list">
                {CHARITIES.map(c => (
                  <button key={c.id} type="button" className={`su-charity-card${charity === c.id ? ' selected' : ''}`} onClick={() => setCharity(c.id)}>
                    <div className="su-charity-info">
                      <span className="su-charity-name">{c.name}</span>
                      <span className="su-charity-tag">{c.tag}</span>
                    </div>
                    <div className={`su-charity-check${charity === c.id ? ' visible' : ''}`}>✓</div>
                  </button>
                ))}
              </div>
              <div className="su-pct-field">
                <div className="su-pct-header">
                  <label>Donation percentage</label>
                  <span className="su-pct-value">{charityPct}%</span>
                </div>
                <input type="range" min={10} max={50} step={1} value={charityPct} onChange={e => setCharityPct(Number(e.target.value))} className="su-pct-slider" />
                <p className="su-pct-note">Minimum 10% · You can increase this anytime in settings</p>
              </div>
              {error && <div className="su-error">{error}</div>}
              <div className="su-btn-row">
                <button type="button" className="su-btn-secondary" onClick={() => setStep('plan')}>Back</button>
                <button type="button" className="su-btn-primary" disabled={loading} onClick={handleFinalSubmit}>
                  {loading ? <span className="su-spinner" /> : 'Create account'}
                </button>
              </div>
            </>
          )}

          <p className="su-switch">Already have an account? <Link href="/auth/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  )
}