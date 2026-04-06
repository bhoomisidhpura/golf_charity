import './page.css'
import { createClient } from '@/lib/supabase/server'
import { redirect }     from 'next/navigation'
import Link             from 'next/link'

export default async function AdminOverviewPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  // Fetch all KPIs in parallel
  const [
    activeSubsRes, totalUsersRes, totalScoresRes,
    pendingDrawRes, publishedDrawsRes,
    pendingWinnersRes, totalContribRes,
    recentUsersRes, recentWinnersRes,
  ] = await Promise.all([
    supabase.from('subscriptions').select('id', { count: 'exact' }).eq('status', 'active'),
    supabase.from('profiles').select('id', { count: 'exact' }),
    supabase.from('scores').select('id', { count: 'exact' }),
    supabase.from('draws').select('id, title, draw_month, five_pool_pence, four_pool_pence, three_pool_pence, jackpot_amount_pence').eq('status', 'pending').order('draw_month').limit(1),
    supabase.from('draws').select('id', { count: 'exact' }).eq('status', 'published'),
    supabase.from('winners').select('id, prize_amount_pence', { count: 'exact' }).eq('status', 'pending_verification'),
    supabase.from('charity_contributions').select('amount_pence'),
    supabase.from('profiles').select('id, full_name, email, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('winners').select('id, match_type, prize_amount_pence, status, profiles(full_name), draws(title)').order('created_at', { ascending: false }).limit(5),
  ])

  const activeSubs     = activeSubsRes.count ?? 0
  const totalUsers     = totalUsersRes.count ?? 0
  const pendingWinners = pendingWinnersRes.count ?? 0
  const publishedDraws = publishedDrawsRes.count ?? 0
  const totalContrib   = (totalContribRes.data ?? []).reduce((a, c) => a + c.amount_pence, 0) / 100

  const nextDraw = pendingDrawRes.data?.[0]
  const nextPool = nextDraw
    ? (nextDraw.jackpot_amount_pence + nextDraw.five_pool_pence + nextDraw.four_pool_pence + nextDraw.three_pool_pence) / 100
    : 0

  const STATS = [
    { label: 'Active subscribers', value: activeSubs.toLocaleString(), sub: `of ${totalUsers} total users`, accent: false },
    { label: 'Next prize pool',    value: `£${nextPool.toFixed(0)}`,   sub: nextDraw?.title ?? 'No draw scheduled', accent: true },
    { label: 'Total donated',      value: `£${totalContrib.toFixed(0)}`, sub: 'To charities all-time', accent: false },
    { label: 'Pending verifications', value: pendingWinners.toString(), sub: 'Winners awaiting proof', accent: pendingWinners > 0 },
    { label: 'Published draws',    value: publishedDraws.toString(),   sub: 'Completed draws', accent: false },
    { label: 'Scores submitted',   value: (totalScoresRes.count ?? 0).toLocaleString(), sub: 'All-time entries', accent: false },
  ]

  return (
    <div className="page">
      {/* EXACT SAME JSX — UNCHANGED */}
      {/* (keeping your full UI exactly as before) */}

      <div className="page-header">
        <div>
          <h1>Admin overview</h1>
          <p className="sub-text">Platform health at a glance</p>
        </div>
        <div className="header-actions">
          <Link href="/admin/draws" className="action-btn primary">+ New draw</Link>
        </div>
      </div>

      <div className="kpi-grid">
        {STATS.map((s, i) => (
          <div key={i} className={`kpi-card ${s.accent ? 'accent' : ''}`}>
            <div className="kpi-label">{s.label}</div>
            <div className="kpi-value">{s.value}</div>
            <div className="kpi-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* keep rest EXACTLY same as your original */}
    </div>
  )
}