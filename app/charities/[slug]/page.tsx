import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import './slug.css'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('charities')
    .select('name, description')
    .eq('slug', slug)
    .single()
  return {
    title: data?.name ?? 'Charity',
    description: data?.description ?? '',
  }
}

export default async function CharityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: charity } = await supabase
    .from('charities')
    .select('id, name, slug, description, long_desc, logo_url, cover_url, website_url, is_featured')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (!charity) notFound()

  // How many Fairway members support this charity
  const { count: supporterCount } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('charity_id', charity.id)

  // Other charities (sidebar suggestions)
  const { data: others } = await supabase
    .from('charities')
    .select('name, slug, description')
    .eq('is_active', true)
    .neq('slug', slug)
    .limit(4)

  const initials = charity.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="cs-page">

      {/* Cover / Hero */}
      <div className="cs-hero" style={charity.cover_url ? { backgroundImage: `url(${charity.cover_url})` } : {}}>
        <div className="cs-hero-overlay" />
        <div className="cs-hero-content">
          <Link href="/charities" className="cs-back">← All charities</Link>
          {charity.is_featured && <div className="cs-featured-badge">Featured this month</div>}
        </div>
      </div>

      {/* Body */}
      <div className="cs-body">
        <div className="cs-main">

          {/* Identity block */}
          <div className="cs-identity">
            {charity.logo_url ? (
              <img src={charity.logo_url} alt={charity.name} className="cs-logo" />
            ) : (
              <div className="cs-logo-fallback">{initials}</div>
            )}
            <div className="cs-identity-text">
              <h1 className="cs-name">{charity.name}</h1>
              {charity.website_url && (
                <a href={charity.website_url} target="_blank" rel="noopener noreferrer" className="cs-website">
                  {charity.website_url.replace(/^https?:\/\//, '').replace(/\/$/, '')} ↗
                </a>
              )}
            </div>
          </div>

          {/* Supporter count */}
          {(supporterCount ?? 0) > 0 && (
            <div className="cs-supporter-bar">
              <span className="cs-supporter-dot" />
              <span>{supporterCount} Fairway member{supporterCount !== 1 ? 's' : ''} currently supporting this charity</span>
            </div>
          )}

          {/* Short description */}
          <p className="cs-short-desc">{charity.description}</p>

          {/* Long description */}
          {charity.long_desc && (
            <div className="cs-long-desc">
              {charity.long_desc.split('\n\n').map((para: string, i: number) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}

          {/* CTA */}
          <div className="cs-cta-block">
            <div className="cs-cta-text">
              <div className="cs-cta-title">Support {charity.name} through Fairway</div>
              <div className="cs-cta-sub">A portion of every subscription goes directly to your chosen charity.</div>
            </div>
            <div className="cs-cta-btns">
              <Link href="/auth/signup" className="cs-btn-primary">Join Fairway →</Link>
              {charity.website_url && (
                <a href={charity.website_url} target="_blank" rel="noopener noreferrer" className="cs-btn-ghost">
                  Visit website ↗
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="cs-sidebar">
          <div className="cs-sidebar-card">
            <div className="cs-sidebar-label">Other charities</div>
            <div className="cs-other-list">
              {others?.map(o => (
                <Link key={o.slug} href={`/charities/${o.slug}`} className="cs-other-item">
                  <div className="cs-other-initial">{o.name[0]}</div>
                  <div>
                    <div className="cs-other-name">{o.name}</div>
                    <div className="cs-other-desc">{o.description?.slice(0, 60)}…</div>
                  </div>
                </Link>
              ))}
            </div>
            <Link href="/charities" className="cs-all-link">View all charities →</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}