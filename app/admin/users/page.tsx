import './page.css'
import { createClient } from '@/lib/supabase/server'
import { redirect }     from 'next/navigation'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string; page?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') redirect('/dashboard')

  const search = searchParams.q ?? ''
  const filter = searchParams.status ?? 'all'
  const page   = Math.max(1, Number(searchParams.page ?? 1))
  const limit  = 20
  const offset = (page - 1) * limit

  let query = supabase
    .from('profiles')
    .select(`
      id, full_name, email, created_at, onboarding_done, charity_pct,
      subscriptions ( status, plan, amount_pence, current_period_end ),
      charities ( name )
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data: users, count } = await query
  const totalPages = Math.ceil((count ?? 0) / limit)

  const STATUS_COLOR: Record<string, string> = {
    active:    'green',
    inactive:  'gray',
    cancelled: 'red',
    lapsed:    'amber',
    trialing:  'blue',
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="sub-text">{count ?? 0} total members</p>
        </div>
      </div>

      <div className="toolbar">
        <form className="search-wrap" method="get">
          <span className="search-icon">⌕</span>
          <input name="q" defaultValue={search} placeholder="Search by name or email…" className="search-input" />
          {['all','active','inactive','cancelled','lapsed'].map(s => (
            <a key={s} href={`?status=${s}${search ? `&q=${search}` : ''}`} className={`filter-pill ${filter === s ? 'active' : ''}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </a>
          ))}
        </form>
      </div>

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Subscription</th>
              <th>Plan</th>
              <th>Charity %</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(users ?? []).map((u: any) => {
              const sub    = u.subscriptions?.[0]
              const status = sub?.status ?? 'inactive'
              const color  = STATUS_COLOR[status] ?? 'gray'
              return (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <div className="avatar">{(u.full_name || u.email || '?')[0].toUpperCase()}</div>
                      <div>
                        <div className="user-name">{u.full_name || '—'}</div>
                        <div className="user-email">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`pill c-${color}`}>{status}</span></td>
                  <td className="muted">{sub?.plan ? (sub.plan === 'yearly' ? 'Annual' : 'Monthly') : '—'}</td>
                  <td className="muted">{u.charity_pct ?? 10}%</td>
                  <td className="muted">{new Date(u.created_at).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'2-digit' })}</td>
                  <td><a href={`/admin/users/${u.id}`} className="row-action">View →</a></td>
                </tr>
              )
            })}
            {(users ?? []).length === 0 && (
              <tr><td colSpan={6} className="empty-row">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          {page > 1 && <a href={`?page=${page - 1}${search ? `&q=${search}` : ''}${filter !== 'all' ? `&status=${filter}` : ''}`} className="page-btn">← Prev</a>}
          <span className="page-info">Page {page} of {totalPages}</span>
          {page < totalPages && <a href={`?page=${page + 1}${search ? `&q=${search}` : ''}${filter !== 'all' ? `&status=${filter}` : ''}`} className="page-btn">Next →</a>}
        </div>
      )}
    </div>
  )
}