'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import './CreateDrawButton.css'

export default function CreateDrawButton() {
  const [open,    setOpen]    = useState(false)
  const [month,   setMonth]   = useState('')
  const [title,   setTitle]   = useState('')
  const [mode,    setMode]    = useState<'random' | 'algorithmic'>('random')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.from('draws').insert({
      title,
      draw_month: `${month}-01`,
      mode,
      status: 'pending',
    })
    setLoading(false)
    if (!error) { setOpen(false); router.refresh() }
  }

  return (
    <>
      <button className="create-btn" onClick={() => setOpen(true)}>+ New draw</button>

      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Create new draw</div>
            <form onSubmit={handleCreate} className="modal-form">
              <div className="field">
                <label>Draw title</label>
                <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. May 2025 Draw" />
              </div>
              <div className="field">
                <label>Draw month</label>
                <input type="month" required value={month} onChange={e => setMonth(e.target.value)} />
              </div>
              <div className="field">
                <label>Draw mode</label>
                <div className="mode-row">
                  {(['random','algorithmic'] as const).map(m => (
                    <button key={m} type="button" className={`mode-btn ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>
                      {m === 'random' ? 'Random' : 'Algorithmic'}
                    </button>
                  ))}
                </div>
                <div className="mode-desc">
                  {mode === 'random' ? 'Standard lottery-style random number generation.' : 'Weighted by most/least frequent user scores.'}
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Creating…' : 'Create draw'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
    </>
  )
}