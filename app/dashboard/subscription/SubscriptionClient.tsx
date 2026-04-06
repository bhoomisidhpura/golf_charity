'use client'

import { useState } from 'react'
import './subscription.css'

declare global {
  interface Window {
    Razorpay: any
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if (document.getElementById('razorpay-sdk')) return resolve(true)
    const script = document.createElement('script')
    script.id  = 'razorpay-sdk'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload  = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

type Props = {
  userId:       string
  userEmail:    string
  userName:     string
  currentPlan:  string | null
  currentStatus: string | null
  renewDate:    string
}

export default function SubscriptionClient({
  userId,
  userEmail,
  userName,
  currentPlan,
  currentStatus,
  renewDate,
}: Props) {
  const [selected, setSelected] = useState<'monthly' | 'yearly'>('monthly')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const subActive = currentStatus === 'active'

  async function handleSubscribe() {
    setLoading(true)
    setError('')

    try {
      const sdkLoaded = await loadRazorpayScript()
      if (!sdkLoaded) throw new Error('Could not load Razorpay. Check your connection.')

      // 1. Create order
      const orderRes = await fetch('/api/razorpay/create-order', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ plan: selected }),
      })
      const order = await orderRes.json()
      if (!orderRes.ok) throw new Error(order.error ?? 'Order creation failed')

      // 2. Open Razorpay checkout
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:         order.keyId,
          amount:      order.amount,
          currency:    order.currency,
          name:        'Fairway Golf Charity',
          description: `${selected === 'yearly' ? 'Annual' : 'Monthly'} subscription`,
          order_id:    order.orderId,
          prefill: {
            name:  userName,
            email: userEmail,
          },
          theme: { color: '#5cffa0' },
          handler: async (response: any) => {
            // 3. Verify payment
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method:  'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
                plan:   selected,
                user_id: userId,
              }),
            })
            const result = await verifyRes.json()
            if (!verifyRes.ok) { reject(new Error(result.error)); return }
            resolve()
          },
          modal: {
            ondismiss: () => reject(new Error('dismissed')),
          },
        })
        rzp.open()
      })

      // Success — reload page to show new status
      window.location.reload()
    } catch (err: any) {
      if (err.message !== 'dismissed') setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sub-page">
      <div className="sub-header">
        <h1 className="sub-title">Subscription</h1>
        <p className="sub-sub">Manage your Fairway membership</p>
      </div>

      {/* Current status */}
      {subActive && (
        <div className="sub-current-card">
          <div className="sub-current-top">
            <div>
              <div className="sub-current-label">Current plan</div>
              <div className="sub-current-plan">{currentPlan === 'yearly' ? 'Annual' : 'Monthly'} membership</div>
            </div>
            <div className="sub-active-pill">Active</div>
          </div>
          <div className="sub-current-detail">
            Renews {renewDate} · You&apos;re entered into all upcoming draws
          </div>
        </div>
      )}

      {/* Plan picker */}
      {!subActive && (
        <>
          <div className="sub-section-label">Choose a plan</div>
          <div className="sub-plans">
            {/* Monthly */}
            <button
              className={`sub-plan-card${selected === 'monthly' ? ' selected' : ''}`}
              onClick={() => setSelected('monthly')}
            >
              <div className="sub-plan-top">
                <div className="sub-plan-name">Monthly</div>
                {selected === 'monthly' && <span className="sub-plan-check">✓</span>}
              </div>
              <div className="sub-plan-price">₹4.99<span className="sub-plan-per">/mo</span></div>
              <div className="sub-plan-desc">Billed every month. Cancel anytime.</div>
            </button>

            {/* Yearly */}
            <button
              className={`sub-plan-card${selected === 'yearly' ? ' selected' : ''}`}
              onClick={() => setSelected('yearly')}
            >
              <div className="sub-plan-top">
                <div className="sub-plan-name">Annual</div>
                <span className="sub-plan-badge">Save 17%</span>
                {selected === 'yearly' && <span className="sub-plan-check">✓</span>}
              </div>
              <div className="sub-plan-price">₹49.99<span className="sub-plan-per">/yr</span></div>
              <div className="sub-plan-desc">Billed once a year. Best value.</div>
            </button>
          </div>

          {error && <div className="sub-error">{error}</div>}

          <button
            className="sub-pay-btn"
            onClick={handleSubscribe}
            disabled={loading}
          >
            {loading ? 'Opening checkout…' : `Subscribe · ${selected === 'yearly' ? '₹49.99/yr' : '₹4.99/mo'}`}
          </button>

          <p className="sub-secure-note">
            🔒 Payments secured by Razorpay. UPI, cards, netbanking accepted.
          </p>
        </>
      )}

      {/* What you get */}
      <div className="sub-perks">
        <div className="sub-section-label" style={{ marginBottom: 16 }}>What&apos;s included</div>
        <div className="sub-perks-grid">
          {[
            { icon: '🎯', title: 'Monthly prize draws',   desc: 'Automatic entry when you have 5+ scores' },
            { icon: '💰', title: 'Cash prizes',           desc: 'Jackpot, 4-match and 3-match tiers' },
            { icon: '❤️', title: 'Charity contribution',  desc: 'Your sub directly funds your chosen charity' },
            { icon: '📊', title: 'Score tracking',        desc: 'Log Stableford scores and track your form' },
          ].map(p => (
            <div key={p.title} className="sub-perk-card">
              <div className="sub-perk-icon">{p.icon}</div>
              <div className="sub-perk-title">{p.title}</div>
              <div className="sub-perk-desc">{p.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}