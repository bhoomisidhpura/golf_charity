import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SubscriptionClient from './SubscriptionClient'

export default async function SubscriptionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: sub }, { data: profile }] = await Promise.all([
    supabase.from('subscriptions')
      .select('status, plan, current_period_end, cancel_at_period_end')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single(),
  ])

  const renewDate = sub?.current_period_end
    ? new Date(sub.current_period_end).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '—'

  return (
    <SubscriptionClient
      userId={user.id}
      userEmail={user.email ?? ''}
      userName={profile?.full_name ?? ''}
      currentPlan={sub?.plan ?? null}
      currentStatus={sub?.status ?? null}
      renewDate={renewDate}
    />
  )
}