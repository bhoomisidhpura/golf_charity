import Link from 'next/link'
import './page.css'

export default function PricingPage() {
  const FEATURES = [
    { label: 'Monthly draw entry',           monthly: true,  yearly: true  },
    { label: '5 Stableford score slots',      monthly: true,  yearly: true  },
    { label: 'Charity donation (min 10%)',    monthly: true,  yearly: true  },
    { label: 'Score & draw history',          monthly: true,  yearly: true  },
    { label: 'Winner verification portal',   monthly: true,  yearly: true  },
    { label: 'Cancel anytime',               monthly: true,  yearly: true  },
    { label: '12 draws for the price of 9',  monthly: false, yearly: true  },
    { label: 'Priority winner processing',   monthly: false, yearly: true  },
    { label: 'Annual charity impact report', monthly: false, yearly: true  },
  ]

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div className="header-tag">Pricing</div>
        <h1>Simple, honest<br /><em>pricing.</em></h1>
        <p className="header-sub">No hidden fees. No complicated tiers. Just one platform that funds charity, rewards you, and makes your golf mean more.</p>
      </div>

      {/* Plans */}
      <div className="plans-section">
        <div className="plans-grid">

          {/* Monthly */}
          <div className="plan-card">
            <div className="plan-name">Monthly</div>
            <div className="plan-price">
              £9.99
              <span className="plan-per">/month</span>
            </div>
            <div className="plan-billed">Billed monthly · Cancel anytime</div>

            <div className="plan-breakdown">
              <div className="breakdown-title">Where your money goes</div>
              <div className="breakdown-row">
                <span>Prize pool</span>
                <span className="breakdown-val green">£4.00 (40%)</span>
              </div>
              <div className="breakdown-row">
                <span>Charity donation</span>
                <span className="breakdown-val blue">£1.00+ (10%+)</span>
              </div>
              <div className="breakdown-row">
                <span>Platform & ops</span>
                <span className="breakdown-val muted">£4.99 (50%)</span>
              </div>
            </div>

            <Link href="/auth/signup?plan=monthly" className="plan-btn ghost-btn">
              Get started monthly
            </Link>
          </div>

          {/* Annual */}
          <div className="plan-card featured">
            <div className="featured-badge">Best value · Save 25%</div>
            <div className="plan-name">Annual</div>
            <div className="plan-price">
              £89.99
              <span className="plan-per">/year</span>
            </div>
            <div className="plan-billed">Equivalent to £7.50/month · Billed once a year</div>

            <div className="plan-breakdown">
              <div className="breakdown-title">Where your money goes</div>
              <div className="breakdown-row">
                <span>Prize pool</span>
                <span className="breakdown-val green">£36.00 (40%)</span>
              </div>
              <div className="breakdown-row">
                <span>Charity donation</span>
                <span className="breakdown-val blue">£9.00+ (10%+)</span>
              </div>
              <div className="breakdown-row">
                <span>Platform & ops</span>
                <span className="breakdown-val muted">£44.99 (50%)</span>
              </div>
            </div>

            <Link href="/auth/signup?plan=yearly" className="plan-btn primary-btn">
              Start annual plan →
            </Link>
          </div>

        </div>

        {/* Savings callout */}
        <div className="savings-callout">
          <span className="savings-icon">★</span>
          Annual members save £29.89 per year — that's 3 extra months of draws at no cost.
        </div>
      </div>

      {/* Feature comparison */}
      <div className="comparison-section">
        <div className="comparison-inner">
          <h2>What's included</h2>
          <div className="comparison-table">
            <div className="comp-header">
              <div className="comp-feature-col">Feature</div>
              <div className="comp-plan-col">Monthly</div>
              <div className="comp-plan-col annual-col">Annual</div>
            </div>
            {FEATURES.map((f, i) => (
              <div key={i} className={`comp-row ${!f.monthly && !f.yearly ? 'dim' : ''}`}>
                <div className="comp-feature-col">{f.label}</div>
                <div className="comp-plan-col">
                  {f.monthly
                    ? <span className="check green-check">✓</span>
                    : <span className="cross">—</span>}
                </div>
                <div className="comp-plan-col annual-col">
                  {f.yearly
                    ? <span className="check green-check">✓</span>
                    : <span className="cross">—</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charity note */}
      <div className="charity-note">
        <div className="charity-note-inner">
          <div className="cn-icon">♡</div>
          <div className="cn-body">
            <div className="cn-title">You control your charity contribution</div>
            <div className="cn-desc">The 10% minimum is just the floor. You can donate up to 50% of your subscription to charity via a simple slider in your dashboard. Change your charity or increase your giving at any time — no lock-in.</div>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="faq-section">
        <div className="faq-inner">
          <h2>Pricing questions</h2>
          <div className="faq-list">
            {[
              ['Can I cancel anytime?', 'Yes. Monthly plans can be cancelled before your next billing date with no penalty. Annual plans can be cancelled to stop renewal at the end of the year.'],
              ['Is there a free trial?', 'Not currently. However, if you join and find it\'s not for you, contact us within 7 days and we\'ll sort out a full refund.'],
              ['What payment methods are accepted?', 'We accept all major credit and debit cards via our secure payment provider. No cash, cheques, or bank transfers.'],
              ['Will my prize pool contribution change?', 'The 40% allocation to the prize pool is fixed regardless of how many subscribers we have. More subscribers = bigger pool.'],
              ['Can I upgrade from monthly to annual?', 'Yes — at any time from the Subscription page in your dashboard. You\'ll be credited the remaining days on your current plan.'],
              ['Is the charity donation tax deductible?', 'This depends on your location and the charity\'s registered status. We recommend consulting your tax adviser for personal tax advice.'],
            ].map(([q, a], i) => (
              <details key={i} className="faq-item">
                <summary className="faq-q">{q}</summary>
                <p className="faq-a">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="final-cta">
        <h2>Ready to play with purpose?</h2>
        <p>Join thousands of golfers making their game mean more.</p>
        <div className="final-actions">
          <Link href="/auth/signup?plan=yearly"  className="btn-primary">Start annual plan →</Link>
          <Link href="/auth/signup?plan=monthly" className="btn-ghost">Monthly plan</Link>
        </div>
      </div>

      
      `
    </div>
  )
}