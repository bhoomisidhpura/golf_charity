import Link from 'next/link'
import './page.css'

export default function HowItWorksPage() {
  return (
    <div className="page">

      {/* Hero */}
      <section className="hero">
        <div className="hero-tag">How it works</div>
        <h1>Simple by design.<br /><em>Powerful by impact.</em></h1>
        <p className="hero-sub">
          Fairway combines Stableford golf scoring with monthly prize draws and automatic charitable giving. Here's everything you need to know.
        </p>
      </section>

      {/* Steps */}
      <section className="section">
        <div className="steps">
          {[
            {
              num: '01',
              title: 'Choose a plan and a charity',
              body: 'Subscribe monthly (£9.99) or annually (£89.99, saving 25%). At sign-up you choose one of our partner charities. A minimum of 10% of every payment goes directly to that cause. You can increase this percentage or change charity at any time.',
              detail: ['Monthly or annual plan', 'Minimum 10% to your chosen charity', 'Change charity anytime in settings'],
            },
            {
              num: '02',
              title: 'Enter your Stableford scores',
              body: 'After each round, log your Stableford points score (range 1–45) and the date played. Fairway keeps a rolling window of your last 5 scores. Once you have 5 scores on record, you are automatically entered into the next monthly draw.',
              detail: ['5 scores required to enter draws', 'Range: 1 to 45 Stableford points', 'New score replaces the oldest automatically'],
            },
            {
              num: '03',
              title: 'The monthly draw runs',
              body: 'On the last day of each month, five winning numbers are drawn — either randomly or weighted algorithmically. Your 5 most recent scores are your entry numbers. Match 3, 4, or all 5 to win a share of the prize pool.',
              detail: ['Draw runs once per month', 'Your 5 scores = your 5 entry numbers', 'Random or algorithmic draw mode'],
            },
            {
              num: '04',
              title: 'Claim your prize',
              body: 'If you win, you\'ll be notified and asked to submit a screenshot of your scores from your golf club\'s platform (HandicapMaster, IG, club system etc.) as proof. Once verified by our team, your prize is paid out directly.',
              detail: ['Upload proof via your dashboard', 'Admin verifies within 48 hours', 'Prize paid directly to you'],
            },
          ].map((s, i) => (
            <div key={i} className="step">
              <div className="step-left">
                <div className="step-num">{s.num}</div>
              </div>
              <div className="step-right">
                <h2 className="step-title">{s.title}</h2>
                <p className="step-body">{s.body}</p>
                <ul className="step-detail">
                  {s.detail.map(d => <li key={d}>{d}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Prize breakdown */}
      <section className="section dark-section">
        <div className="section-inner">
          <div className="section-tag">Prize structure</div>
          <h2 className="section-h">How the prize pool is split</h2>
          <p className="section-sub">40% of every subscription contributes to the monthly prize pool. It's split across three match tiers.</p>

          <div className="prize-table">
            {[
              { match: '5 numbers matched', tier: 'Jackpot',     pct: '40%', note: 'Rolls over if unclaimed', color: '#5cffa0' },
              { match: '4 numbers matched', tier: 'Major prize', pct: '35%', note: 'Split equally among winners', color: '#85B7EB' },
              { match: '3 numbers matched', tier: 'Prize',       pct: '25%', note: 'Split equally among winners', color: '#EF9F27' },
            ].map((r, i) => (
              <div key={i} className="prize-row">
                <div className="prize-match">{r.match}</div>
                <div className="prize-tier" style={{ color: r.color }}>{r.tier}</div>
                <div className="prize-pct"  style={{ color: r.color }}>{r.pct}</div>
                <div className="prize-note">{r.note}</div>
              </div>
            ))}
          </div>

          <div className="jackpot-note">
            <div className="jn-icon">★</div>
            <div>
              <div className="jn-title">The jackpot rolls over</div>
              <div className="jn-body">If no one matches all 5 numbers in a given month, the jackpot carries forward and adds to the following month's pool — making it grow until someone wins.</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="section-tag">FAQ</div>
        <h2 className="section-h">Common questions</h2>
        <div className="faq-list">
          {[
            ['Do I need to be a member of a golf club?', 'No. You just need to play golf and be able to log your Stableford scores. You\'ll be asked to submit proof from any recognised golf platform when you win.'],
            ['What happens if I miss a month of scores?', 'If you have fewer than 5 scores in the system, you won\'t be entered into that month\'s draw. Your scores roll — adding a new one removes the oldest.'],
            ['Can I change my charity?', 'Yes, at any time from your dashboard. The change takes effect from your next billing cycle.'],
            ['Can I increase my charity donation?', 'Yes. You can donate up to 50% of your subscription to charity. Adjust the slider on your charity page.'],
            ['Is there a minimum contract?', 'No. Monthly plans can be cancelled before the next billing date. Annual plans run for 12 months but can be cancelled to stop renewal.'],
            ['How do I know the draw is fair?', 'Admin can use random generation (standard lottery style) or algorithmic weighting. All draw results are published publicly on the Past Draws page.'],
          ].map(([q, a], i) => (
            <details key={i} className="faq-item">
              <summary className="faq-q">{q}</summary>
              <p className="faq-a">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Ready to play with purpose?</h2>
        <p>Join 2,400+ golfers who are scoring great rounds and funding charities they believe in.</p>
        <Link href="/auth/signup" className="cta-btn">Get started →</Link>
      </section>

      
    </div>
  )
}