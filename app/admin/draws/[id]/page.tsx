import { createClient } from '@/lib/supabase/server'
import { redirect }     from 'next/navigation'
import DrawEngine       from './DrawEngine'

export default async function DrawDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') redirect('/dashboard')

  const { data: draw } = await supabase
    .from('draws')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!draw) redirect('/admin/draws')

  // Get entries + subscriber scores for this draw
  const { data: entries } = await supabase
    .from('draw_entries')
    .select('id, entry_numbers, user_id, profiles(full_name, email)')
    .eq('draw_id', params.id)

  // Active subscriber count for prize pool calc
  const { count: subCount } = await supabase
    .from('subscriptions')
    .select('id', { count: 'exact' })
    .eq('status', 'active')

  // Winners for this draw if published
  const { data: winners } = await supabase
    .from('winners')
    .select('id, match_type, prize_amount_pence, user_id, status, profiles(full_name, email)')
    .eq('draw_id', params.id)

  return (
    <DrawEngine
      draw={draw}
      entries={entries ?? []}
      winners={winners ?? []}
      subCount={subCount ?? 0}
    />
  )
}