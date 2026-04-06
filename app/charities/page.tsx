import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import './page.css'

export default async function CharitiesPage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const supabase = await createClient()
  const search = searchParams.q ?? ''

  let query = supabase
    .from('charities')
    .select('id, name, slug, description, long_desc, is_featured, sort_order')
    .eq('is_active', true)
    .order('sort_order')

  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  const { data: charities } = await query

  const featured  = charities?.filter(c => c.is_featured) ?? []
  const rest      = charities?.filter(c => !c.is_featured) ?? []

  const TAG_COLORS = [
    { bg: 'rgba(92,255,160,.1)',  color: '#5cffa0',  border: 'rgba(92,255,160,.2)'  },
    { bg: 'rgba(133,183,235,.1)', color: '#85B7EB',  border: 'rgba(133,183,235,.2)' },
    { bg: 'rgba(239,159,39,.1)',  color: '#EF9F27',  border: 'rgba(239,159,39,.2)'  },
    { bg: 'rgba(212,83,126,.1)',  color: '#D4537E',  border: 'rgba(212,83,126,.2)'  },
  ]

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="header-tag">Our charities</div>
          <h1>The causes you're<br /><em>funding.</em></h1>
          <p className="header-sub">Every Fairway subscription contributes to one of these partner charities. Your choice, your impact.</p>
        </div>
      </div>

      {/* Search */}
      <div className="search-section">
        <form method="get" className="search-form">
          <div className="search-wrap">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="search-icon">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M11 11l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <input
              name="q"
              defaultValue={search}
              placeholder="Search charities…"
              className="search-input"
            />
          </div>
          {search && (
            <a href="/charities" className="clear-btn">Clear</a>
          )}
        </form>
      </div>

      {/* Featured */}
      {featured.length > 0 && !search && (
        <section className="section">
          <div className="section-label">Featured this month</div>
          <div className="featured-grid">
            {featured.map((c, i) => {
              const tc = TAG_COLORS[i % TAG_COLORS.length]
              return (
                <Link key={c.id} href={`/charities/${c.slug}`} className="featured-card">
                  <div className="card-initial" style={{ background: tc.bg, color: tc.color, borderColor: tc.border }}>
                    {c.name[0]}
                  </div>
                  <div className="featured-badge">Featured</div>
                  <div className="card-name">{c.name}</div>
                  <div className="card-desc">{c.description}</div>
                  <div className="card-link">Learn more →</div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* All charities */}
      <section className="section">
        {!search && <div className="section-label">All charities</div>}
        {search && (
          <div className="search-results-label">
            {charities?.length ?? 0} result{charities?.length !== 1 ? 's' : ''} for "{search}"
          </div>
        )}

        {(charities?.length ?? 0) === 0 ? (
          <div className="empty-state">
            <p>No charities found matching "{search}".</p>
            <a href="/charities" className="clear-btn">Clear search</a>
          </div>
        ) : (
          <div className="charity-grid">
            {(search ? charities ?? [] : rest).map((c, i) => {
              const tc = TAG_COLORS[i % TAG_COLORS.length]
              return (
                <Link key={c.id} href={`/charities/${c.slug}`} className="charity-card">
                  <div className="card-top">
                    <div className="card-initial-sm" style={{ background: tc.bg, color: tc.color, borderColor: tc.border }}>
                      {c.name[0]}
                    </div>
                  </div>
                  <div className="card-name">{c.name}</div>
                  <div className="card-desc">{c.description}</div>
                  <div className="card-link">View charity →</div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <div className="bottom-cta">
        <div className="cta-inner">
          <div>
            <div className="cta-title">Ready to start giving?</div>
            <div className="cta-sub">Choose your charity when you sign up. Change it anytime.</div>
          </div>
          <Link href="/auth/signup" className="cta-btn">Join Fairway →</Link>
        </div>
      </div>

      
    </div>
  )
}