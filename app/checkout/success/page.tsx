'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'

function SuccessInner() {
  const params = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    const plan = params.get('plan') || 'monthly'

    async function simulatePayment() {
      await fetch('/api/simulate-subscription', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ plan }),
      })
      router.push('/dashboard?welcome=1')
    }

    simulatePayment()
  }, [params, router])

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#0c0c0c', color: '#f0ede6',
      fontFamily: 'sans-serif', flexDirection: 'column', gap: '12px',
    }}>
      <div style={{ fontSize: '28px' }}>⛳</div>
      <p style={{ fontSize: '16px', color: 'rgba(240,237,230,.6)', margin: 0 }}>
        Activating your subscription…
      </p>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: '#0c0c0c', color: '#f0ede6',
        fontFamily: 'sans-serif',
      }}>
        <p style={{ color: 'rgba(240,237,230,.5)', margin: 0 }}>Loading…</p>
      </div>
    }>
      <SuccessInner />
    </Suspense>
  )
}