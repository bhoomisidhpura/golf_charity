import './page.css'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function WinningsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: winners } = await supabase
    .from('winners')
    .select(`
      id, match_type, prize_amount_pence, status, payout_status,
      proof_url, created_at, paid_at,
      draws ( title )
    `)
    .eq('user_id', user.id)

  return (
    <div className="page">
      <div className="page-header">
        <h1>Winnings</h1>
        <p className="sub-text">Your prize history</p>
      </div>

      {!winners || winners.length === 0 ? (
        <div className="empty">
          <p>No winnings yet</p>
          <Link href="/dashboard/draws" className="link-btn">View draws →</Link>
        </div>
      ) : (
        <div className="list">
          {winners.map(w => (
            <div key={w.id} className="card">
              <div className="left">
                <p className="match">{w.match_type}</p>
                
              </div>

              <div className="right">
                <p className="amount">£{(w.prize_amount_pence / 100).toFixed(2)}</p>
                <p className="status">{w.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}