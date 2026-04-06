import './page.css'
import { createClient } from '@/lib/supabase/server'
import { redirect }     from 'next/navigation'

export default async function AdminReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') redirect('/dashboard')

  const [
    subsRes, contribRes, drawsRes, winnersRes, scoresRes,
  ] = await Promise.all([
    supabase.from('subscriptions').select('plan, status, created_at, amount_pence'),
    supabase.from('charity_contributions').select('amount_pence, charity_id, charities(name)'),
    supabase.from('draws').select('id, title, status, five_pool_pence, four_pool_pence, three_pool_pence, jackpot_amount_pence, published_at'),
    supabase.from('winners').select('match_type, prize_amount_pence, payout_status'),
    supabase.from('scores').select('points'),
  ])

  const subs      = subsRes.data ?? []
  const contribs  = contribRes.data ?? []
  const draws     = drawsRes.data ?? []
  const winners   = winnersRes.data ?? []
  const scores    = scoresRes.data ?? []

  const activeSubs    = subs.filter(s => s.status === 'active').length
  const monthlySubs   = subs.filter(s => s.plan === 'monthly' && s.status === 'active').length
  const yearlySubs    = subs.filter(s => s.plan === 'yearly'  && s.status === 'active').length
  const totalRevenue  = subs.filter(s => s.status === 'active').reduce((a, s) => a + s.amount_pence, 0) / 100
  const totalDonated  = contribs.reduce((a, c) => a + c.amount_pence, 0) / 100
  const totalPrizes   = winners.reduce((a, w) => a + w.prize_amount_pence, 0) / 100
  const paidOut       = winners.filter(w => w.payout_status === 'paid').reduce((a, w) => a + w.prize_amount_pence, 0) / 100
  const avgScore      = scores.length ? (scores.reduce((a, s) => a + s.points, 0) / scores.length).toFixed(1) : '—'
  const publishedDraws = draws.filter(d => d.status === 'published').length

  const charityMap: Record<string, { name: string; total: number }> = {}
  contribs.forEach((c: any) => {
    const name = c.charities?.name ?? c.charity_id
    if (!charityMap[name]) charityMap[name] = { name, total: 0 }
    charityMap[name].total += c.amount_pence
  })
  const charityBreakdown = Object.values(charityMap).sort((a, b) => b.total - a.total)

  const matchCounts = { five_match: 0, four_match: 0, three_match: 0 }
  winners.forEach(w => { if (w.match_type in matchCounts) (matchCounts as any)[w.match_type]++ })

  const METRICS = [
    { label: 'Active subscribers', value: activeSubs, sub: `${monthlySubs} monthly · ${yearlySubs} annual` },
    { label: 'Monthly revenue',    value: `£${totalRevenue.toFixed(0)}`, sub: 'From active subscriptions' },
    { label: 'Total donated',      value: `£${totalDonated.toFixed(0)}`, sub: 'To charities' },
    { label: 'Total prizes',       value: `£${totalPrizes.toFixed(0)}`,  sub: `£${paidOut.toFixed(0)} paid out` },
    { label: 'Published draws',    value: publishedDraws, sub: `${draws.length} total` },
    { label: 'Avg score',          value: avgScore,        sub: `${scores.length} scores recorded` },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <h1>Reports</h1>
        <p className="sub-text">Platform analytics and statistics</p>
      </div>

      <div className="kpi-grid">
        {METRICS.map((m, i) => (
          <div key={i} className="kpi-card">
            <div className="kpi-label">{m.label}</div>
            <div className="kpi-value">{m.value}</div>
            <div className="kpi-sub">{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-title">Charity contributions</div>
          {charityBreakdown.length === 0 ? (
            <p className="empty-txt">No contributions yet.</p>
          ) : (
            <div className="charity-bars">
              {charityBreakdown.map((c, i) => {
                const pct = totalDonated > 0 ? (c.total / 100 / totalDonated) * 100 : 0
                return (
                  <div key={i} className="bar-row">
                    <div className="bar-label-row">
                      <span className="bar-name">{c.name}</span>
                      <span className="bar-amt">£{(c.total / 100).toFixed(2)}</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="bar-pct">{pct.toFixed(1)}% of total</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">Draw statistics</div>
          <div className="stat-rows">
            <div className="stat-row"><span className="stat-lbl">Total draws run</span><span className="stat-val">{publishedDraws}</span></div>
            <div className="stat-row"><span className="stat-lbl">Total winners</span><span className="stat-val">{winners.length}</span></div>
            <div className="stat-row"><span className="stat-lbl">5-match winners</span><span className="stat-val">{matchCounts.five_match}</span></div>
            <div className="stat-row"><span className="stat-lbl">4-match winners</span><span className="stat-val">{matchCounts.four_match}</span></div>
            <div className="stat-row"><span className="stat-lbl">3-match winners</span><span className="stat-val">{matchCounts.three_match}</span></div>
            <div className="stat-row"><span className="stat-lbl">Prizes paid out</span><span className="stat-val accent">£{paidOut.toFixed(2)}</span></div>
            <div className="stat-row"><span className="stat-lbl">Prizes pending</span><span className="stat-val">£{(totalPrizes - paidOut).toFixed(2)}</span></div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">Subscription breakdown</div>
        <div className="sub-split">
          <div className="split-item">
            <div className="split-label">Monthly plan</div>
            <div className="split-bar-wrap">
              <div className="split-bar monthly" style={{ width: activeSubs > 0 ? `${(monthlySubs / activeSubs) * 100}%` : '0%' }} />
            </div>
            <div className="split-nums">
              <span className="split-count">{monthlySubs}</span>
              <span className="split-pct">{activeSubs > 0 ? ((monthlySubs / activeSubs) * 100).toFixed(0) : 0}%</span>
            </div>
          </div>

          <div className="split-item">
            <div className="split-label">Annual plan</div>
            <div className="split-bar-wrap">
              <div className="split-bar annual" style={{ width: activeSubs > 0 ? `${(yearlySubs / activeSubs) * 100}%` : '0%' }} />
            </div>
            <div className="split-nums">
              <span className="split-count">{yearlySubs}</span>
              <span className="split-pct">{activeSubs > 0 ? ((yearlySubs / activeSubs) * 100).toFixed(0) : 0}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}