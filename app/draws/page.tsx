import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import './page.css'

export default async function DrawsPage() {
  const supabase = await createClient()

  const { data: draws } = await supabase
    .from('draws')
    .select(`
      id, title, draw_month, status, winning_numbers, mode,
      five_pool_pence, four_pool_pence, three_pool_pence, jackpot_amount_pence,
      five_match_rolled_over, published_at
    `)
    .eq('status', 'published')
    .order('draw_month', { ascending: false })

  const { data: winnerCounts } = await supabase
    .from('winners')
    .select('draw_id, match_type')

  // Group winner counts by draw
  const winsMap: Record<string, { five: number; four: number; three: number }> = {}
  ;(winnerCounts ?? []).forEach(w => {
    if (!winsMap[w.draw_id]) winsMap[w.draw_id] = { five: 0, four: 0, three: 0 }
    if (w.match_type === 'five_match')  winsMap[w.draw_id].five++
    if (w.match_type === 'four_match')  winsMap[w.draw_id].four++
    if (w.match_type === 'three_match') winsMap[w.draw_id].three++
  })

  const totalDistributed = (draws ?? []).reduce((a, d) => {
    return a + d.five_pool_pence + d.four_pool_pence + d.three_pool_pence
  }, 0) / 100

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="header-tag">Draw history</div>
          <h1>Past draws &<br /><em>results.</em></h1>
          <p className="header-sub">Every published draw, its winning numbers, and prize distribution — all transparent and publicly accessible.</p>
        </div>
        <div className="header-stat">
          <div className="stat-val">£{totalDistributed.toLocaleString('en-GB', { minimumFractionDigits: 0 })}</div>
          <div className="stat-lbl">Total prize money distributed</div>
        </div>
      </div>

      {/* No draws yet */}
      {(draws ?? []).length === 0 && (
        <div className="empty-section">
          <div className="empty-card">
            <div className="empty-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <path d="M20 4L24.5 14H35.5L26.5 20.5L29.5 31.5L20 25.5L10.5 31.5L13.5 20.5L4.5 14H15.5L20 4Z" stroke="rgba(92,255,160,0.3)" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3>No draws published yet</h3>
            <p>The first draw results will appear here once published. Subscribe now to be part of it.</p>
            <Link href="/auth/signup" className="cta-btn">Join Fairway →</Link>
          </div>
        </div>
      )}

      {/* Draw list */}
      {(draws ?? []).length > 0 && (
        <div className="draws-section">
          <div className="draws-list">
            {(draws ?? []).map(d => {
              const pool  = (d.jackpot_amount_pence + d.five_pool_pence + d.four_pool_pence + d.three_pool_pence) / 100
              const wins  = winsMap[d.id] ?? { five: 0, four: 0, three: 0 }
              const totalWinners = wins.five + wins.four + wins.three

              return (
                <div key={d.id} className="draw-card">
                  <div className="draw-card-top">
                    <div className="draw-card-left">
                      <div className="draw-published">
                        {new Date(d.published_at ?? d.draw_month).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                      <div className="draw-title">{d.title}</div>
                      <div className="draw-mode">{d.mode === 'algorithmic' ? 'Algorithmic draw' : 'Random draw'}</div>
                    </div>
                    <div className="draw-card-right">
                      <div className="pool-label">Prize pool</div>
                      <div className="pool-amount">£{pool.toFixed(0)}</div>
                      {d.five_match_rolled_over && (
                        <div className="rollover-tag">Jackpot rolled over</div>
                      )}
                    </div>
                  </div>

                  {/* Winning numbers */}
                  <div className="winning-section">
                    <div className="winning-label">Winning numbers</div>
                    <div className="balls-row">
                      {(d.winning_numbers ?? []).map((n: number) => (
                        <div key={n} className="ball">{n}</div>
                      ))}
                    </div>
                  </div>

                  {/* Winner breakdown */}
                  <div className="winner-breakdown">
                    {totalWinners === 0 ? (
                      <div className="no-winners">No winners this draw — jackpot rolled over</div>
                    ) : (
                      <>
                        {wins.five > 0 && (
                          <div className="winner-tier jackpot">
                            <span className="tier-name">Jackpot (5-match)</span>
                            <span className="tier-count">{wins.five} winner{wins.five !== 1 ? 's' : ''}</span>
                            <span className="tier-each">£{wins.five > 0 ? ((d.jackpot_amount_pence + d.five_pool_pence) / 100 / wins.five).toFixed(2) : '0'} each</span>
                          </div>
                        )}
                        {wins.four > 0 && (
                          <div className="winner-tier four">
                            <span className="tier-name">4-match</span>
                            <span className="tier-count">{wins.four} winner{wins.four !== 1 ? 's' : ''}</span>
                            <span className="tier-each">£{wins.four > 0 ? (d.four_pool_pence / 100 / wins.four).toFixed(2) : '0'} each</span>
                          </div>
                        )}
                        {wins.three > 0 && (
                          <div className="winner-tier three">
                            <span className="tier-name">3-match</span>
                            <span className="tier-count">{wins.three} winner{wins.three !== 1 ? 's' : ''}</span>
                            <span className="tier-each">£{wins.three > 0 ? (d.three_pool_pence / 100 / wins.three).toFixed(2) : '0'} each</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="bottom-cta">
        <h3>Want to be in the next draw?</h3>
        <p>Subscribe, enter your 5 Stableford scores, and you're automatically entered.</p>
        <Link href="/auth/signup" className="cta-btn">Start playing →</Link>
      </div>

      
    </div>
  )
}