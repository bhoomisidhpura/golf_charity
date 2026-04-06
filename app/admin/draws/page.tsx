import './page.css'
import { createClient }  from '@/lib/supabase/server'
import { redirect }      from 'next/navigation'
import Link              from 'next/link'
import CreateDrawButton  from './CreateDrawButton'

export default async function AdminDrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') redirect('/dashboard')

  const { data: draws } = await supabase
    .from('draws')
    .select('id, title, draw_month, status, mode, five_pool_pence, four_pool_pence, three_pool_pence, jackpot_amount_pence, published_at, winning_numbers')
    .order('draw_month', { ascending: false })

  const { data: activeSubs } = await supabase
    .from('subscriptions')
    .select('id', { count: 'exact' })
    .eq('status', 'active')

  const subCount = activeSubs?.length ?? 0

  const STATUS_MAP: Record<string, { label: string; color: string }> = {
    pending:   { label: 'Pending',   color: 'amber' },
    simulated: { label: 'Simulated', color: 'blue'  },
    published: { label: 'Published', color: 'green' },
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Draws</h1>
          <p className="sub-text">
            Configure, simulate and publish monthly draws · {subCount} active subscribers
          </p>
        </div>
        <CreateDrawButton />
      </div>

      <div className="draw-list">
        {(draws ?? []).length === 0 && (
          <div className="empty-card">
            <p>No draws yet. Create the first one to get started.</p>
          </div>
        )}

        {(draws ?? []).map(d => {
          const st   = STATUS_MAP[d.status] ?? STATUS_MAP.pending
          const pool = (d.jackpot_amount_pence + d.five_pool_pence + d.four_pool_pence + d.three_pool_pence) / 100

          return (
            <div key={d.id} className="draw-row">
              <div className="draw-row-left">
                <span className={`status-pill c-${st.color}`}>{st.label}</span>

                <div className="draw-title-txt">{d.title}</div>

                <div className="draw-meta">
                  {new Date(d.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                  {' · '}
                  {d.mode === 'algorithmic' ? 'Algorithmic' : 'Random'} draw
                  {d.published_at && ` · Published ${new Date(d.published_at).toLocaleDateString('en-GB', { day:'numeric', month:'short' })}`}
                </div>

                {d.winning_numbers && (
                  <div className="winning-nums">
                    {d.winning_numbers.map((n: number) => (
                      <span key={n} className="num-ball">{n}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="draw-row-right">
                <div className="pool-label">Prize pool</div>
                <div className="pool-amount">£{pool.toFixed(0)}</div>

                <Link href={`/admin/draws/${d.id}`} className="manage-btn">
                  {d.status === 'published' ? 'View' : 'Manage'} →
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}