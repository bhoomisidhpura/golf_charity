import Link from 'next/link'
import './page.css'

export default function Home() {
  return (
    <main className="root">

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg">
          <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="hero-svg" aria-hidden="true">
            <ellipse cx="600" cy="700" rx="900" ry="320" fill="#0d1a0f" opacity="0.9"/>
            <ellipse cx="200" cy="620" rx="500" ry="200" fill="#0f1f10" opacity="0.8"/>
            <ellipse cx="950" cy="640" rx="480" ry="180" fill="#0a160b" opacity="0.7"/>
            <ellipse cx="580" cy="580" rx="260" ry="80" fill="#112213" opacity="0.6"/>
            <line x1="680" y1="320" x2="680" y2="490" stroke="rgba(255,255,255,0.15)" strokeWidth="2"/>
            <polygon points="680,320 720,338 680,356" fill="rgba(92,255,160,0.4)"/>
            <circle cx="460" cy="488" r="9" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.06)" strokeWidth="1"/>
            {[[120,80],[340,40],[780,60],[1050,90],[960,200],[150,250],[1100,300]].map(([x,y],i) => (
              <circle key={i} cx={x} cy={y} r="1.5" fill="rgba(92,255,160,0.4)" opacity={0.5 + (i % 3) * 0.2}/>
            ))}
            <path d="M460 488 Q560 300 680 330" fill="none" stroke="rgba(92,255,160,0.12)" strokeWidth="1.5" strokeDasharray="6 6"/>
            <ellipse cx="600" cy="490" rx="400" ry="40" fill="rgba(92,255,160,0.04)"/>
          </svg>
          <div className="hero-grid" />
          <div className="hero-glow" />
        </div>

        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-tag">Golf · Charity · Monthly draws</div>
            <h1 className="hero-h1">
              Play the game.<br/>
              Change the <em>world.</em>
            </h1>
            <p className="hero-p">
              Every Stableford score you enter. Every subscription paid. A real portion goes to a charity you believe in — while you compete for monthly cash prizes.
            </p>
            <div className="hero-actions">
              <Link href="/auth/signup" className="btn-primary">Start playing for good →</Link>
              <Link href="/auth/login"  className="btn-ghost">Sign in</Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars">
                {['J','M','R','A','T'].map((l,i) => (
                  <div key={i} className="proof-av" style={{ zIndex: 5-i, marginLeft: i===0 ? 0 : -10 }}>{l}</div>
                ))}
              </div>
              <span className="proof-text">2,400+ members already playing for good</span>
            </div>
          </div>

          <div className="hero-stats">
            <div className="float-card">
              <div className="float-val">£40K+</div>
              <div className="float-lbl">Donated to charity</div>
            </div>
            <div className="float-card accent">
              <div className="float-val">£2,800</div>
              <div className="float-lbl">This month's jackpot</div>
            </div>
            <div className="float-card">
              <div className="float-val">12</div>
              <div className="float-lbl">Charities supported</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="section">
        <div className="section-inner">
          <div className="section-tag">How it works</div>
          <h2 className="section-h2">Three steps to playing with purpose</h2>
          <div className="steps-grid">
            {[
              {
                num: '01',
                title: 'Subscribe & choose your cause',
                desc: 'Pick a monthly or annual plan. Select the charity you want to support. At least 10% of every payment goes directly to them.',
              },
              {
                num: '02',
                title: 'Enter your Stableford scores',
                desc: 'Log your last 5 rounds in Stableford format. Your scores become your draw entry numbers — the better you play, the more interesting your draw.',
              },
              {
                num: '03',
                title: 'Win prizes, fund charity',
                desc: 'Every month a draw runs. Match 3, 4 or all 5 numbers to win your share of the prize pool. No match? The jackpot rolls over and grows.',
              },
            ].map((s, i) => (
              <div key={i} className="step-card">
                <div className="step-num">{s.num}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="section-cta">
            <Link href="/how-it-works" className="btn-ghost-sm">Full explanation →</Link>
          </div>
        </div>
      </section>

      {/* ── PRIZE POOL ── */}
      <section className="section dark-section">
        <div className="section-inner">
          <div className="section-tag">Prize structure</div>
          <h2 className="section-h2">Every penny accounted for</h2>
          <div className="prize-layout">
            <div className="prize-left">
              <p className="prize-intro">40% of every subscription goes into the monthly prize pool — split across three match tiers. The jackpot rolls over if unclaimed.</p>
              <div className="prize-tiers">
                {[
                  { match: '5-number match', pct: '40%', label: 'Jackpot',      color: '#5cffa0', rollover: true  },
                  { match: '4-number match', pct: '35%', label: 'Major prize',  color: '#85B7EB', rollover: false },
                  { match: '3-number match', pct: '25%', label: 'Prize',        color: '#EF9F27', rollover: false },
                ].map((t, i) => (
                  <div key={i} className="tier-row">
                    <div className="tier-left">
                      <div className="tier-match">{t.match}</div>
                      <div className="tier-label">{t.label}</div>
                    </div>
                    <div className="tier-right">
                      {t.rollover && <span className="rollover-tag">Rolls over</span>}
                      <div className="tier-pct" style={{ color: t.color }}>{t.pct}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="prize-right">
              <div className="pool-visual">
                <div className="pool-ring outer" />
                <div className="pool-ring mid"   />
                <div className="pool-ring inner" />
                <div className="pool-center">
                  <div className="pool-amount">£2,800</div>
                  <div className="pool-sub">This month's jackpot</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CHARITY ── */}
      <section className="section">
        <div className="section-inner">
          <div className="section-tag">Charitable giving</div>
          <h2 className="section-h2">Your game. Their future.</h2>
          <div className="charity-grid">
            {[
              { name: 'Golf Foundation',          tag: 'Youth sport' },
              { name: 'Macmillan Cancer Support', tag: 'Health'      },
              { name: 'Help for Heroes',          tag: 'Veterans'    },
              { name: "Alzheimer's Society",      tag: 'Health'      },
            ].map((c, i) => (
              <div key={i} className="charity-card">
                <div className="charity-initial">{c.name[0]}</div>
                <div className="charity-tag-pill">{c.tag}</div>
                <div className="charity-name">{c.name}</div>
              </div>
            ))}
          </div>
          <div className="charity-cta">
            <p>Choose your charity at signup. Change it anytime. Increase your donation percentage whenever you like.</p>
            <Link href="/charities" className="btn-ghost-sm">View all charities →</Link>
          </div>
        </div>
      </section>

      {/* ── PLANS ── */}
      <section className="section dark-section">
        <div className="section-inner">
          <div className="section-tag">Pricing</div>
          <h2 className="section-h2">Simple, honest pricing</h2>
          <div className="plans-grid">
            <div className="plan-card">
              <div className="plan-name">Monthly</div>
              <div className="plan-price">£9.99<span className="plan-per">/month</span></div>
              <ul className="plan-features">
                <li>Monthly draw entry</li>
                <li>5 Stableford score slots</li>
                <li>Min. 10% to charity</li>
                <li>Cancel anytime</li>
              </ul>
              <Link href="/auth/signup" className="plan-btn ghost-btn">Get started</Link>
            </div>
            <div className="plan-card featured-plan">
              <div className="plan-badge">Best value · Save 25%</div>
              <div className="plan-name">Annual</div>
              <div className="plan-price">£89.99<span className="plan-per">/year</span></div>
              <ul className="plan-features">
                <li>Everything in Monthly</li>
                <li>12 draws for the price of 9</li>
                <li>Priority winner processing</li>
                <li>Annual charity report</li>
              </ul>
              <Link href="/auth/signup" className="plan-btn primary-btn">Start annual plan →</Link>
            </div>
          </div>
          <div className="pricing-link">
            <Link href="/pricing" className="btn-ghost-sm">Full pricing details →</Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-inner">

          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-logo">
                <span className="logo-hex">⬡</span>
                <span className="logo-text">FAIRWAY</span>
              </div>
              <p className="footer-tagline">Play with purpose.<br/>Every round counts.</p>
              <Link href="/auth/signup" className="btn-primary footer-cta-btn">Start playing for good →</Link>
            </div>

            <div className="footer-nav-cols">
              <div className="footer-col">
                <div className="footer-col-label">Product</div>
                <Link href="/how-it-works" className="footer-link">How it works</Link>
                <Link href="/pricing"      className="footer-link">Pricing</Link>
                <Link href="/draws"        className="footer-link">Past draws</Link>
                <Link href="/charities"    className="footer-link">Charities</Link>
              </div>
              <div className="footer-col">
                <div className="footer-col-label">Account</div>
                <Link href="/auth/signup"      className="footer-link">Join now</Link>
                <Link href="/auth/login"       className="footer-link">Sign in</Link>
                <Link href="/dashboard"        className="footer-link">Dashboard</Link>
                <Link href="/dashboard/scores" className="footer-link">My scores</Link>
              </div>
              <div className="footer-col">
                <div className="footer-col-label">This month</div>
                <div className="footer-stat-item">
                  <span className="footer-stat-val">£2,800</span>
                  <span className="footer-stat-lbl">Current jackpot</span>
                </div>
                <div className="footer-stat-item">
                  <span className="footer-stat-val">£40K+</span>
                  <span className="footer-stat-lbl">Donated to charity</span>
                </div>
                <div className="footer-stat-item">
                  <span className="footer-stat-val">2,400+</span>
                  <span className="footer-stat-lbl">Active members</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-copy">© 2025 Fairway. All rights reserved.</p>
            <div className="footer-legal">
              <Link href="/privacy" className="footer-link">Privacy policy</Link>
              <Link href="/terms"   className="footer-link">Terms of service</Link>
              <Link href="/contact" className="footer-link">Contact</Link>
            </div>
          </div>

        </div>
      </footer>

    </main>
  )
}