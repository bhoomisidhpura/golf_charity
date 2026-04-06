import './page.css'
import { createClient } from '@/lib/supabase/server'
import { redirect }     from 'next/navigation'
import WinnerActions    from './WinnerActions'

export default async function AdminWinnersPage({
  searchParams,
}: { searchParams: { status?: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') redirect('/dashboard')

  const filter = searchParams.status ?? 'all'

  let query = supabase
    .from('winners')
    .select(`
      id, match_type, prize_amount_pence, status, payout_status,
      proof_url, created_at, verified_at, paid_at, admin_notes,
      profiles ( full_name, email ),
      draws ( title, draw_month )
    `)
    .order('created_at', { ascending: false })

  if (filter !== 'all') query = query.eq('status', filter)

  const { data: winners } = await query

  const counts = {
    all:                  winners?.length ?? 0,
    pending_verification: winners?.filter(w => w.status === 'pending_verification').length ?? 0,
    approved:             winners?.filter(w => w.status === 'approved').length ?? 0,
    paid:                 winners?.filter(w => w.payout_status === 'paid').length ?? 0,
  }

  const STATUS_TABS = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'pending_verification', label: 'Pending', count: counts.pending_verification },
    { key: 'approved', label: 'Approved', count: counts.approved },
    { key: 'paid', label: 'Paid', count: counts.paid },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Winners</h1>
          <p className="sub-text">Verify proof submissions and manage payouts</p>
        </div>
        {counts.pending_verification > 0 && (
          <div className="alert-badge">{counts.pending_verification} pending</div>
        )}
      </div>

      <div className="tabs">
        {STATUS_TABS.map(t => (
          <a key={t.key} href={`?status=${t.key}`} className={`tab ${filter === t.key ? 'active' : ''}`}>
            {t.label}
            {t.count > 0 && <span className="tab-count">{t.count}</span>}
          </a>
        ))}
      </div>

      {(winners ?? []).length === 0 ? (
        <div className="empty-card">
          <p>No winners found for this filter.</p>
        </div>
      ) : (
        <div className="winner-list">
          {(winners ?? []).map((w: any) => (
            <div key={w.id} className={`winner-card ${w.status === 'pending_verification' ? 'highlight' : ''}`}>
              <div className="winner-top">
                <div className="winner-left">
                  <div className="winner-avatar">{(w.profiles?.full_name || '?')[0].toUpperCase()}</div>
                  <div>
                    <div className="winner-name">{w.profiles?.full_name ?? '—'}</div>
                    <div className="winner-email">{w.profiles?.email ?? '—'}</div>
                  </div>
                </div>
                <div className="winner-right">
                  <div className="prize-amount">£{(w.prize_amount_pence / 100).toFixed(2)}</div>
                  <div className="match-label">{w.match_type.replace(/_/g,' ').replace('match','-match')}</div>
                </div>
              </div>

              <div className="winner-meta">
                <span className="meta-item">{(w.draws as any)?.title ?? '—'}</span>
                <span className="meta-sep">·</span>
                <span className="meta-item">
                  {new Date(w.created_at).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}
                </span>
              </div>

              {w.proof_url && (
                <div className="proof-section">
                  <div className="proof-label">Submitted proof</div>
                  <a href={w.proof_url} target="_blank" rel="noreferrer" className="proof-link">
                    View proof image →
                  </a>
                </div>
              )}

              {!w.proof_url && w.status === 'pending_verification' && (
                <div className="no-proof">No proof submitted yet</div>
              )}

              <WinnerActions winner={w} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}