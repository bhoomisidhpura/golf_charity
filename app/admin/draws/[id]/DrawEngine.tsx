'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Draw    = { id: string; title: string; draw_month: string; status: string; mode: string; winning_numbers: number[] | null; five_pool_pence: number; four_pool_pence: number; three_pool_pence: number; jackpot_amount_pence: number }
type Entry   = { id: string; entry_numbers: number[]; user_id: string; profiles: any }
type Winner  = { id: string; match_type: string; prize_amount_pence: number; user_id: string; status: string; profiles: any }

export default function DrawEngine({
  draw, entries, winners: initialWinners, subCount
}: {
  draw: Draw; entries: Entry[]; winners: Winner[]; subCount: number
}) {
  const router   = useRouter()
  const supabase = createClient()

  const [winNums,    setWinNums]    = useState<number[]>(draw.winning_numbers ?? [])
  const [simResults, setSimResults] = useState<any[] | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [simLoading, setSimLoading] = useState(false)
  const [error,      setError]      = useState('')
  const [winners,    setWinners]    = useState<Winner[]>(initialWinners)

  const isPublished = draw.status === 'published'
  const totalPool   = (draw.jackpot_amount_pence + draw.five_pool_pence + draw.four_pool_pence + draw.three_pool_pence) / 100

  // ── Generate random winning numbers (1–45, no duplicates) ──
  function generateRandom() {
    const nums = new Set<number>()
    while (nums.size < 5) nums.add(Math.floor(Math.random() * 45) + 1)
    setWinNums(Array.from(nums).sort((a, b) => a - b))
    setSimResults(null)
  }

  // ── Generate algorithmic (weighted by score frequency) ──
  function generateAlgorithmic() {
    const freq: Record<number, number> = {}
    entries.forEach(e => e.entry_numbers.forEach(n => { freq[n] = (freq[n] ?? 0) + 1 }))
    // Weight inversely — less common numbers are "harder to match", more interesting draw
    const pool: number[] = []
    for (let n = 1; n <= 45; n++) {
      const weight = Math.max(1, 10 - (freq[n] ?? 0))
      for (let i = 0; i < weight; i++) pool.push(n)
    }
    const chosen = new Set<number>()
    while (chosen.size < 5) {
      chosen.add(pool[Math.floor(Math.random() * pool.length)])
    }
    setWinNums(Array.from(chosen).sort((a, b) => a - b))
    setSimResults(null)
  }

  // ── Simulate — check all entries against current winNums ──
  function simulate() {
    if (winNums.length !== 5) { setError('Generate 5 winning numbers first.'); return }
    setSimLoading(true); setError('')

    const results = entries.map(entry => {
      const matched = entry.entry_numbers.filter(n => winNums.includes(n))
      let matchType: string | null = null
      if (matched.length === 5) matchType = 'five_match'
      else if (matched.length === 4) matchType = 'four_match'
      else if (matched.length === 3) matchType = 'three_match'
      return { ...entry, matched, matchType }
    }).filter(r => r.matchType)

    setTimeout(() => { setSimResults(results); setSimLoading(false) }, 600)
  }

  // ── Publish draw ──
  async function publish() {
    if (winNums.length !== 5) { setError('You need exactly 5 winning numbers.'); return }
    if (!simResults) { setError('Run simulation first before publishing.'); return }
    setPublishing(true); setError('')

    // Group by match type to split prizes
    const fiveMatches   = simResults.filter(r => r.matchType === 'five_match')
    const fourMatches   = simResults.filter(r => r.matchType === 'four_match')
    const threeMatches  = simResults.filter(r => r.matchType === 'three_match')

    const fivePrize  = fiveMatches.length  ? Math.floor(draw.five_pool_pence  / fiveMatches.length)  : 0
    const fourPrize  = fourMatches.length  ? Math.floor(draw.four_pool_pence  / fourMatches.length)  : 0
    const threePrize = threeMatches.length ? Math.floor(draw.three_pool_pence / threeMatches.length) : 0

    // Insert winners
    const winnerRows = simResults.map(r => ({
      draw_id:            draw.id,
      user_id:            r.user_id,
      draw_entry_id:      r.id,
      match_type:         r.matchType,
      matched_numbers:    r.matched,
      prize_amount_pence: r.matchType === 'five_match' ? fivePrize : r.matchType === 'four_match' ? fourPrize : threePrize,
    }))

    if (winnerRows.length > 0) {
      const { error: insertErr } = await supabase.from('winners').insert(winnerRows)
      if (insertErr) { setError(insertErr.message); setPublishing(false); return }
    }

    // Update draw — rollover jackpot if no 5-match
    const rollover = fiveMatches.length === 0
    await supabase.from('draws').update({
      status:           'published',
      winning_numbers:  winNums,
      published_at:     new Date().toISOString(),
      five_match_rolled_over: rollover,
    }).eq('id', draw.id)

    setPublishing(false)
    router.refresh()
  }

  const MATCH_LABELS: Record<string, string> = {
    five_match: '5-match (Jackpot)', four_match: '4-match', three_match: '3-match',
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{draw.title}</h1>
          <p className="sub-text">
            {new Date(draw.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            {' · '}{draw.mode === 'algorithmic' ? 'Algorithmic' : 'Random'} mode
            {' · '}{entries.length} entries
          </p>
        </div>
        <span className={`status-badge s-${draw.status}`}>{draw.status}</span>
      </div>

      {/* Prize pools */}
      <div className="pool-grid">
        <div className="pool-card jackpot">
          <div className="pool-label">Jackpot (5-match)</div>
          <div className="pool-val">£{((draw.jackpot_amount_pence + draw.five_pool_pence) / 100).toFixed(0)}</div>
          <div className="pool-pct">40% of pool</div>
        </div>
        <div className="pool-card">
          <div className="pool-label">4-match</div>
          <div className="pool-val">£{(draw.four_pool_pence / 100).toFixed(0)}</div>
          <div className="pool-pct">35% of pool</div>
        </div>
        <div className="pool-card">
          <div className="pool-label">3-match</div>
          <div className="pool-val">£{(draw.three_pool_pence / 100).toFixed(0)}</div>
          <div className="pool-pct">25% of pool</div>
        </div>
        <div className="pool-card total">
          <div className="pool-label">Total pool</div>
          <div className="pool-val">£{totalPool.toFixed(0)}</div>
          <div className="pool-pct">{subCount} active subs</div>
        </div>
      </div>

      {!isPublished ? (
        <>
          {/* Number generator */}
          <div className="panel">
            <div className="panel-title">Winning numbers</div>

            <div className="num-display">
              {winNums.length > 0 ? (
                <div className="balls-row">
                  {winNums.map(n => <span key={n} className="ball-lg">{n}</span>)}
                </div>
              ) : (
                <div className="no-nums">No numbers generated yet</div>
              )}
            </div>

            <div className="gen-actions">
              <button className="gen-btn" onClick={draw.mode === 'algorithmic' ? generateAlgorithmic : generateRandom}>
                {draw.mode === 'algorithmic' ? '⟳ Generate (algorithmic)' : '⟳ Generate (random)'}
              </button>
              {winNums.length === 5 && (
                <button className="sim-btn" onClick={simulate} disabled={simLoading}>
                  {simLoading ? 'Simulating…' : '▶ Run simulation'}
                </button>
              )}
            </div>

            {/* Manual override */}
            <div className="manual-section">
              <div className="manual-label">Or enter numbers manually (1–45, space separated)</div>
              <input
                type="text"
                className="manual-input"
                placeholder="e.g. 5 12 23 31 44"
                onChange={e => {
                  const nums = e.target.value.trim().split(/\s+/).map(Number).filter(n => n >= 1 && n <= 45)
                  if (nums.length === 5) setWinNums([...new Set(nums)].sort((a, b) => a - b))
                }}
              />
            </div>
          </div>

          {/* Simulation results */}
          {simResults && (
            <div className="panel">
              <div className="panel-title">
                Simulation preview
                <span className="sim-count">{simResults.length} winner{simResults.length !== 1 ? 's' : ''} found</span>
              </div>
              {simResults.length === 0 ? (
                <p className="no-winners">No matches found. The jackpot will roll over.</p>
              ) : (
                <div className="sim-table-wrap">
                  <table className="sim-table">
                    <thead><tr><th>User</th><th>Match type</th><th>Matched numbers</th><th>Prize</th></tr></thead>
                    <tbody>
                      {simResults.map((r, i) => {
                        const prize = r.matchType === 'five_match'
                          ? Math.floor(draw.five_pool_pence / simResults.filter(x => x.matchType === 'five_match').length)
                          : r.matchType === 'four_match'
                          ? Math.floor(draw.four_pool_pence / simResults.filter(x => x.matchType === 'four_match').length)
                          : Math.floor(draw.three_pool_pence / simResults.filter(x => x.matchType === 'three_match').length)
                        return (
                          <tr key={i}>
                            <td>
                              <div className="user-name">{r.profiles?.full_name ?? '—'}</div>
                              <div className="user-email">{r.profiles?.email ?? '—'}</div>
                            </td>
                            <td><span className={`match-pill m-${r.matchType}`}>{MATCH_LABELS[r.matchType]}</span></td>
                            <td>
                              <div className="matched-balls">
                                {r.matched.map((n: number) => <span key={n} className="ball-sm matched">{n}</span>)}
                              </div>
                            </td>
                            <td className="prize-col">£{(prize / 100).toFixed(2)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {error && <div className="error-msg">{error}</div>}

          {simResults && (
            <div className="publish-bar">
              <div className="publish-info">
                <div className="publish-title">Ready to publish?</div>
                <div className="publish-sub">This action is irreversible. Winners will be notified and asked to submit proof.</div>
              </div>
              <button className="publish-btn" onClick={publish} disabled={publishing}>
                {publishing ? 'Publishing…' : 'Publish results →'}
              </button>
            </div>
          )}
        </>
      ) : (
        /* Published view */
        <div className="panel">
          <div className="panel-title">Winning numbers</div>
          <div className="balls-row" style={{ marginBottom: 24 }}>
            {(draw.winning_numbers ?? []).map(n => <span key={n} className="ball-lg">{n}</span>)}
          </div>
          <div className="panel-title">Winners ({winners.length})</div>
          {winners.length === 0 ? (
            <p className="no-winners">No winners in this draw. Jackpot rolled over.</p>
          ) : (
            <div className="sim-table-wrap">
              <table className="sim-table">
                <thead><tr><th>Winner</th><th>Match</th><th>Prize</th><th>Status</th></tr></thead>
                <tbody>
                  {winners.map(w => (
                    <tr key={w.id}>
                      <td>
                        <div className="user-name">{w.profiles?.full_name ?? '—'}</div>
                        <div className="user-email">{w.profiles?.email ?? '—'}</div>
                      </td>
                      <td><span className={`match-pill m-${w.match_type}`}>{MATCH_LABELS[w.match_type]}</span></td>
                      <td className="prize-col">£{(w.prize_amount_pence / 100).toFixed(2)}</td>
                      <td><span className={`status-pill s-${w.status}`}>{w.status.replace(/_/g,' ')}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .page { animation:fadeUp .3s ease both; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
        .page-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:20px; }
        h1 { font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:#f0ede6; margin:0 0 4px; }
        .sub-text { font-size:13px; color:rgba(240,237,230,.4); margin:0; }
        .status-badge { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.07em; padding:6px 14px; border-radius:100px; }
        .s-pending   { background:rgba(239,159,39,.1); color:#EF9F27; }
        .s-simulated { background:rgba(55,138,221,.1); color:#85B7EB; }
        .s-published { background:rgba(92,255,160,.1); color:#5cffa0; }

        .pool-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:20px; }
        @media(max-width:900px){ .pool-grid{grid-template-columns:repeat(2,1fr)} }
        .pool-card { background:#161616; border:1px solid rgba(255,255,255,.07); border-radius:10px; padding:16px; }
        .pool-card.jackpot { border-color:rgba(92,255,160,.2); }
        .pool-card.total   { border-color:rgba(255,107,107,.15); }
        .pool-label { font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:rgba(240,237,230,.35); margin-bottom:6px; }
        .pool-val   { font-family:'Playfair Display',serif; font-size:24px; font-weight:700; color:#f0ede6; margin-bottom:3px; }
        .pool-card.jackpot .pool-val { color:#5cffa0; }
        .pool-pct   { font-size:11px; color:rgba(240,237,230,.3); }

        .panel { background:#161616; border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:22px; margin-bottom:14px; }
        .panel-title { font-size:14px; font-weight:600; color:#f0ede6; margin-bottom:16px; display:flex; align-items:center; gap:10px; }
        .sim-count { font-size:12px; font-weight:400; color:rgba(240,237,230,.4); }

        .num-display { min-height:60px; display:flex; align-items:center; margin-bottom:16px; }
        .balls-row { display:flex; gap:10px; flex-wrap:wrap; }
        .ball-lg { width:44px; height:44px; border-radius:50%; background:rgba(92,255,160,.15); color:#5cffa0; border:1.5px solid rgba(92,255,160,.35); font-size:14px; font-weight:700; display:flex; align-items:center; justify-content:center; }
        .no-nums { font-size:14px; color:rgba(240,237,230,.3); }

        .gen-actions { display:flex; gap:10px; margin-bottom:16px; }
        .gen-btn { background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.12); color:#f0ede6; border-radius:8px; padding:10px 18px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; transition:background .15s; }
        .gen-btn:hover { background:rgba(255,255,255,.1); }
        .sim-btn { background:rgba(92,255,160,.1); border:1px solid rgba(92,255,160,.25); color:#5cffa0; border-radius:8px; padding:10px 18px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; }
        .sim-btn:disabled { opacity:.5; cursor:not-allowed; }

        .manual-section { border-top:1px solid rgba(255,255,255,.06); padding-top:16px; }
        .manual-label { font-size:12px; color:rgba(240,237,230,.35); margin-bottom:8px; }
        .manual-input { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); border-radius:8px; padding:10px 13px; font-size:14px; color:#f0ede6; font-family:'DM Sans',sans-serif; outline:none; width:100%; box-sizing:border-box; }
        .manual-input:focus { border-color:rgba(92,255,160,.4); }

        .no-winners { font-size:14px; color:rgba(240,237,230,.4); margin:0; }

        .sim-table-wrap { overflow-x:auto; }
        .sim-table { width:100%; border-collapse:collapse; }
        .sim-table th { font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:rgba(240,237,230,.3); font-weight:600; padding:0 0 10px; text-align:left; border-bottom:1px solid rgba(255,255,255,.06); }
        .sim-table td { padding:11px 0; border-bottom:1px solid rgba(255,255,255,.04); font-size:13px; vertical-align:middle; }
        .sim-table tr:last-child td { border-bottom:none; }
        .user-name  { font-size:13px; font-weight:500; color:#f0ede6; }
        .user-email { font-size:11px; color:rgba(240,237,230,.35); }
        .matched-balls { display:flex; gap:4px; }
        .ball-sm { width:24px; height:24px; border-radius:50%; font-size:10px; font-weight:700; display:flex; align-items:center; justify-content:center; }
        .ball-sm.matched { background:rgba(92,255,160,.15); color:#5cffa0; border:1px solid rgba(92,255,160,.3); }
        .prize-col { font-weight:700; color:#5cffa0 !important; }

        .match-pill { display:inline-block; font-size:10px; font-weight:600; padding:3px 8px; border-radius:100px; white-space:nowrap; }
        .m-five_match  { background:rgba(92,255,160,.15); color:#5cffa0; }
        .m-four_match  { background:rgba(55,138,221,.1);  color:#85B7EB; }
        .m-three_match { background:rgba(239,159,39,.1);  color:#EF9F27; }

        .status-pill { display:inline-block; font-size:10px; font-weight:600; padding:3px 8px; border-radius:100px; text-transform:capitalize; }
        .s-pending_verification { background:rgba(239,159,39,.1); color:#EF9F27; }
        .s-approved { background:rgba(92,255,160,.1); color:#5cffa0; }
        .s-paid     { background:rgba(92,255,160,.15); color:#5cffa0; }
        .s-rejected { background:rgba(226,75,74,.1);  color:#E24B4A; }

        .error-msg { background:rgba(255,80,80,.08); border:1px solid rgba(255,80,80,.2); border-radius:8px; padding:11px 14px; font-size:13px; color:#ff8080; margin-bottom:14px; }

        .publish-bar { background:rgba(255,107,107,.05); border:1px solid rgba(255,107,107,.2); border-radius:12px; padding:20px 24px; display:flex; align-items:center; justify-content:space-between; gap:20px; }
        .publish-title { font-size:15px; font-weight:600; color:#f0ede6; margin-bottom:4px; }
        .publish-sub   { font-size:13px; color:rgba(240,237,230,.45); }
        .publish-btn { background:#ff6b6b; color:#fff; border:none; border-radius:9px; padding:12px 24px; font-size:14px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; white-space:nowrap; transition:opacity .2s; }
        .publish-btn:disabled { opacity:.5; cursor:not-allowed; }
        .publish-btn:hover:not(:disabled) { opacity:.88; }
      `}</style>
    </div>
  )
}