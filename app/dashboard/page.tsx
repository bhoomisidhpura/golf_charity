import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import './dashboard.css'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [profileRes, subRes, scoresRes, drawRes, winsRes] = await Promise.all([
    supabase.from('profiles').select('full_name, charity_id, charity_pct, onboarding_done').eq('id', user.id).single(),
    supabase.from('subscriptions').select('status, plan, current_period_end, amount_pence, cancel_at_period_end').eq('user_id', user.id).maybeSingle(),
    supabase.from('scores').select('points, played_on').eq('user_id', user.id).order('played_on', { ascending: false }).limit(5),
    supabase.from('draws').select('id, title, draw_month, status, five_pool_pence, four_pool_pence, three_pool_pence, jackpot_amount_pence').eq('status', 'pending').order('draw_month', { ascending: true }).limit(1),
    supabase.from('winners').select('match_type, prize_amount_pence, status').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
  ])

  const profile  = profileRes.data
  const sub      = subRes.data
  const scores   = scoresRes.data ?? []
  const nextDraw = drawRes.data?.[0] ?? null
  const wins     = winsRes.data ?? []

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there'
  const totalPool = nextDraw
    ? ((nextDraw.five_pool_pence + nextDraw.four_pool_pence + nextDraw.three_pool_pence + nextDraw.jackpot_amount_pence) / 100)
    : 0
  const avgScore = scores.length
    ? Math.round(scores.reduce((a, s) => a + s.points, 0) / scores.length)
    : null
  const totalWon = wins.reduce((a, w) => a + w.prize_amount_pence, 0) / 100

  const subActive = sub?.status === 'active'
  const renewDate = sub?.current_period_end
    ? new Date(sub.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—'

  return (
    <div className="db-page">
      {/* Header */}
      <div className="db-page-header">
        <div>
          <h1 className="db-title">Good to see you, {firstName}</h1>
          <p className="db-sub-text">Here&apos;s your Fairway overview</p>
        </div>
        <Link href="/dashboard/scores" className="db-cta-btn">+ Add score</Link>
      </div>

      {/* Status bar */}
      <div className={`db-status-bar ${subActive ? 'active' : 'inactive'}`}>
        <span className="db-status-dot" />
        <span className="db-status-text">
          {subActive
            ? `Subscription active · ${sub?.plan === 'yearly' ? 'Annual' : 'Monthly'} plan · renews ${renewDate}`
            : 'No active subscription — '}
        </span>
        {!subActive && <Link href="/dashboard/subscription" className="db-status-link">Activate now →</Link>}
      </div>

      {/* Stats grid */}
      <div className="db-stats-grid">
        <div className="db-stat-card">
          <div className="db-stat-label">Scores entered</div>
          <div className="db-stat-value">
            {scores.length}<span className="db-stat-denom">/5</span>
          </div>
          <div className="db-stat-sub">
            {scores.length < 5 ? `${5 - scores.length} more to be draw-eligible` : 'Draw eligible ✓'}
          </div>
        </div>
        <div className="db-stat-card">
          <div className="db-stat-label">Average score</div>
          <div className="db-stat-value">{avgScore ?? '—'}</div>
          <div className="db-stat-sub">Stableford points</div>
        </div>
        <div className="db-stat-card accent">
          <div className="db-stat-label">Next prize pool</div>
          <div className="db-stat-value">£{totalPool.toFixed(0)}</div>
          <div className="db-stat-sub">{nextDraw?.title ?? 'No draw scheduled'}</div>
        </div>
        <div className="db-stat-card">
          <div className="db-stat-label">Total won</div>
          <div className="db-stat-value">£{totalWon.toFixed(2)}</div>
          <div className="db-stat-sub">Lifetime winnings</div>
        </div>
      </div>

      {/* Two-column row */}
      <div className="db-two-col">
        {/* Recent scores */}
        <div className="db-panel">
          <div className="db-panel-header">
            <h2 className="db-panel-title">Recent scores</h2>
            <Link href="/dashboard/scores" className="db-panel-link">Manage →</Link>
          </div>
          {scores.length === 0 ? (
            <div className="db-empty-state">
              <p>No scores yet. Add your first score to enter draws.</p>
              <Link href="/dashboard/scores" className="db-btn-ghost">Add score →</Link>
            </div>
          ) : (
            <div className="db-score-list">
              {scores.map((s, i) => (
                <div key={i} className="db-score-row">
                  <div className="db-score-date">
                    {new Date(s.played_on).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </div>
                  <div className="db-score-bar-wrap">
                    <div className="db-score-bar" style={{ width: `${(s.points / 45) * 100}%` }} />
                  </div>
                  <div className="db-score-pts">{s.points} pts</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next draw */}
        <div className="db-panel">
          <div className="db-panel-header">
            <h2 className="db-panel-title">Next draw</h2>
            <Link href="/dashboard/draws" className="db-panel-link">History →</Link>
          </div>
          {nextDraw ? (
            <div className="db-draw-card">
              <div className="db-draw-title">{nextDraw.title}</div>
              <div className="db-prize-tiers">
                <div className="db-tier">
                  <span className="db-tier-label">Jackpot (5-match)</span>
                  <span className="db-tier-val">£{((nextDraw.jackpot_amount_pence + nextDraw.five_pool_pence) / 100).toFixed(0)}</span>
                </div>
                <div className="db-tier">
                  <span className="db-tier-label">4-match</span>
                  <span className="db-tier-val">£{(nextDraw.four_pool_pence / 100).toFixed(0)}</span>
                </div>
                <div className="db-tier">
                  <span className="db-tier-label">3-match</span>
                  <span className="db-tier-val">£{(nextDraw.three_pool_pence / 100).toFixed(0)}</span>
                </div>
              </div>
              <div className="db-draw-status-pill">
                {scores.length >= 5
                  ? <span className="db-pill-green">You are entered ✓</span>
                  : <span className="db-pill-amber">Need {5 - scores.length} more score{5 - scores.length !== 1 ? 's' : ''}</span>}
              </div>
            </div>
          ) : (
            <div className="db-empty-state"><p>No upcoming draw scheduled yet.</p></div>
          )}
        </div>
      </div>

      {/* Recent wins */}
      {wins.length > 0 && (
        <div className="db-panel db-panel-mt">
          <div className="db-panel-header">
            <h2 className="db-panel-title">Recent winnings</h2>
            <Link href="/dashboard/winnings" className="db-panel-link">View all →</Link>
          </div>
          <div className="db-wins-list">
            {wins.map((w, i) => (
              <div key={i} className="db-win-row">
                <div className="db-win-type">{w.match_type.replace('_match', '-match').replace('_', ' ')}</div>
                <div className="db-win-amount">£{(w.prize_amount_pence / 100).toFixed(2)}</div>
                <div className={`db-win-status s-${w.status}`}>{w.status.replace('_', ' ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}