import { createClient } from '@/lib/supabase/server'
import { redirect }     from 'next/navigation'
import Link             from 'next/link'
import './page.css'

export default async function DrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Get user's scores
  const { data: scores } = await supabase
    .from('scores')
    .select('points, played_on')
    .eq('user_id', user.id)
    .order('played_on', { ascending: false })
    .limit(5)

  const hasEnoughScores = (scores?.length ?? 0) >= 5

  // Auto-enter user into any pending draws they haven't entered yet
  if (hasEnoughScores) {
    const { data: pendingDraws } = await supabase
      .from('draws')
      .select('id')
      .eq('status', 'pending')

    for (const draw of pendingDraws ?? []) {
      const { data: existingEntry } = await supabase
        .from('draw_entries')
        .select('id')
        .eq('draw_id', draw.id)
        .eq('user_id', user.id)
        .maybeSingle()

      if (!existingEntry) {
        const entryNumbers = (scores ?? []).map(s => s.points)
        await supabase.from('draw_entries').insert({
          draw_id:       draw.id,
          user_id:       user.id,
          entry_numbers: entryNumbers,
        })
      }
    }
  }

  // Now fetch all draw entries
  const { data: entries } = await supabase
    .from('draw_entries')
    .select(`
      id, entry_numbers, created_at,
      draws ( id, title, draw_month, status, winning_numbers,
              five_pool_pence, four_pool_pence, three_pool_pence, jackpot_amount_pence )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const { data: wins } = await supabase
    .from('winners')
    .select('draw_id, match_type, prize_amount_pence, matched_numbers')
    .eq('user_id', user.id)

  const winsMap = new Map(wins?.map(w => [w.draw_id, w]) ?? [])

  const upcoming = entries?.filter(e => (e.draws as any)?.status === 'pending')   ?? []
  const past     = entries?.filter(e => (e.draws as any)?.status === 'published') ?? []

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My draws</h1>
          <p className="sub-text">Your entry history and results</p>
        </div>
        <div className={`elig-badge ${hasEnoughScores ? 'yes' : 'no'}`}>
          {hasEnoughScores ? '✓ Draw eligible' : `Need ${5 - (scores?.length ?? 0)} more score${5 - (scores?.length ?? 0) !== 1 ? 's' : ''}`}
        </div>
      </div>

      {/* Score summary */}
      {!hasEnoughScores && (
        <div className="score-prompt">
          <div className="score-prompt-left">
            <div className="score-prompt-title">You need 5 scores to enter draws</div>
            <div className="score-prompt-sub">You have {scores?.length ?? 0} of 5 scores entered. Add {5 - (scores?.length ?? 0)} more to qualify for the next draw.</div>
          </div>
          <Link href="/dashboard/scores" className="prompt-btn">Add scores →</Link>
        </div>
      )}

      {hasEnoughScores && upcoming.length === 0 && (
        <div className="score-prompt success-prompt">
          <div className="score-prompt-left">
            <div className="score-prompt-title">✓ You're entered into all upcoming draws</div>
            <div className="score-prompt-sub">Your 5 most recent scores are your entry numbers. Good luck!</div>
          </div>
        </div>
      )}

      {/* Upcoming */}
      <section className="section">
        <h2 className="section-title">Upcoming</h2>
        {upcoming.length === 0 ? (
          <div className="empty-card">
            <p>{hasEnoughScores ? 'No upcoming draws scheduled yet.' : 'Enter 5 scores to qualify for upcoming draws.'}</p>
            {!hasEnoughScores && <Link href="/dashboard/scores" className="link-btn">Add scores →</Link>}
          </div>
        ) : (
          <div className="draw-list">
            {upcoming.map(entry => {
              const draw = entry.draws as any
              const pool = ((draw.jackpot_amount_pence + draw.five_pool_pence + draw.four_pool_pence + draw.three_pool_pence) / 100).toFixed(0)
              return (
                <div key={entry.id} className="draw-card upcoming-card">
                  <div className="draw-card-left">
                    <div className="draw-badge pending">Entered ✓</div>
                    <div className="draw-name">{draw.title}</div>
                    <div className="draw-date">
                      {new Date(draw.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                  <div className="draw-card-right">
                    <div className="numbers-label">Your entry numbers</div>
                    <div className="number-balls">
                      {entry.entry_numbers.map((n: number) => (
                        <span key={n} className="ball">{n}</span>
                      ))}
                    </div>
                    <div className="pool-text">Prize pool: £{pool}</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Past draws */}
      <section className="section">
        <h2 className="section-title">Past draws</h2>
        {past.length === 0 ? (
          <div className="empty-card"><p>No completed draws yet.</p></div>
        ) : (
          <div className="draw-list">
            {past.map(entry => {
              const draw = entry.draws as any
              const win  = winsMap.get(draw.id)
              return (
                <div key={entry.id} className={`draw-card ${win ? 'win-card' : ''}`}>
                  <div className="draw-card-left">
                    <div className={`draw-badge ${win ? 'winner' : 'published'}`}>
                      {win ? `Won — ${win.match_type.replace('_match','').replace('_',' ')}-match` : 'No match'}
                    </div>
                    <div className="draw-name">{draw.title}</div>
                    <div className="draw-date">
                      {new Date(draw.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                    </div>
                    {win && (
                      <div className="win-amount">£{(win.prize_amount_pence / 100).toFixed(2)} prize</div>
                    )}
                  </div>
                  <div className="draw-card-right">
                    <div className="numbers-section">
                      <div>
                        <div className="numbers-label">Your numbers</div>
                        <div className="number-balls">
                          {entry.entry_numbers.map((n: number) => {
                            const matched = win?.matched_numbers?.includes(n)
                            return <span key={n} className={`ball ${matched ? 'matched' : ''}`}>{n}</span>
                          })}
                        </div>
                      </div>
                      {draw.winning_numbers && (
                        <div>
                          <div className="numbers-label">Winning numbers</div>
                          <div className="number-balls">
                            {draw.winning_numbers.map((n: number) => (
                              <span key={n} className="ball winning">{n}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      
    </div>
  )
}