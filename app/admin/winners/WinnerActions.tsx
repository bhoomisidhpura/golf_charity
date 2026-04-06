'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function WinnerActions({ winner }: { winner: any }) {
  const [loading, setLoading] = useState<string | null>(null)
  const [notes,   setNotes]   = useState(winner.admin_notes ?? '')
  const router    = useRouter()
  const supabase  = createClient()

  async function update(payload: Record<string, any>) {
    setLoading(JSON.stringify(payload))
    await supabase.from('winners').update({ ...payload, admin_notes: notes }).eq('id', winner.id)
    setLoading(null)
    router.refresh()
  }

  const STATUS_MAP: Record<string, { label: string; color: string }> = {
    pending_verification: { label: 'Awaiting proof', color: 'amber' },
    approved:             { label: 'Approved',       color: 'green' },
    rejected:             { label: 'Rejected',       color: 'red'   },
    paid:                 { label: 'Paid out',       color: 'green' },
  }
  const s = STATUS_MAP[winner.status] ?? STATUS_MAP.pending_verification

  return (
    <div className="actions-wrap">
      <div className="current-status">
        <span className={`status-pill c-${s.color}`}>{s.label}</span>
        {winner.payout_status === 'paid' && <span className="paid-tag">Payment sent</span>}
      </div>

      <div className="notes-field">
        <label>Admin notes</label>
        <input
          type="text"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Optional notes for this winner…"
        />
      </div>

      <div className="action-buttons">
        {winner.status === 'pending_verification' && winner.proof_url && (
          <>
            <button
              className="btn-approve"
              disabled={loading !== null}
              onClick={() => update({ status: 'approved', verified_at: new Date().toISOString() })}
            >
              {loading ? '…' : '✓ Approve'}
            </button>
            <button
              className="btn-reject"
              disabled={loading !== null}
              onClick={() => update({ status: 'rejected' })}
            >
              {loading ? '…' : '✕ Reject'}
            </button>
          </>
        )}
        {winner.status === 'approved' && winner.payout_status === 'pending' && (
          <button
            className="btn-paid"
            disabled={loading !== null}
            onClick={() => update({ payout_status: 'paid', status: 'paid', paid_at: new Date().toISOString() })}
          >
            {loading ? '…' : '£ Mark as paid'}
          </button>
        )}
        {winner.status === 'rejected' && (
          <button
            className="btn-reset"
            disabled={loading !== null}
            onClick={() => update({ status: 'pending_verification' })}
          >
            Reset to pending
          </button>
        )}
      </div>

      <style jsx>{`
        .actions-wrap { border-top:1px solid rgba(255,255,255,.06); padding-top:14px; }
        .current-status { display:flex; align-items:center; gap:8px; margin-bottom:12px; }
        .status-pill { display:inline-block; font-size:11px; font-weight:600; padding:4px 10px; border-radius:100px; }
        .c-amber { background:rgba(239,159,39,.1); color:#EF9F27; }
        .c-green { background:rgba(92,255,160,.1);  color:#5cffa0; }
        .c-red   { background:rgba(226,75,74,.1);   color:#E24B4A; }
        .paid-tag { font-size:11px; color:rgba(92,255,160,.7); }
        .notes-field { display:flex; flex-direction:column; gap:6px; margin-bottom:12px; }
        .notes-field label { font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:rgba(240,237,230,.35); }
        .notes-field input { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:7px; padding:9px 12px; font-size:13px; color:#f0ede6; font-family:'DM Sans',sans-serif; outline:none; width:100%; box-sizing:border-box; }
        .notes-field input:focus { border-color:rgba(255,107,107,.3); }
        .action-buttons { display:flex; gap:8px; flex-wrap:wrap; }
        .btn-approve { background:rgba(92,255,160,.1); color:#5cffa0; border:1px solid rgba(92,255,160,.25); border-radius:7px; padding:8px 16px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; transition:background .15s; }
        .btn-approve:hover { background:rgba(92,255,160,.18); }
        .btn-reject  { background:rgba(226,75,74,.08); color:#E24B4A; border:1px solid rgba(226,75,74,.2); border-radius:7px; padding:8px 16px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; }
        .btn-paid    { background:#ff6b6b; color:#fff; border:none; border-radius:7px; padding:8px 16px; font-size:13px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; }
        .btn-reset   { background:rgba(255,255,255,.06); color:rgba(240,237,230,.55); border:1px solid rgba(255,255,255,.1); border-radius:7px; padding:8px 16px; font-size:13px; font-family:'DM Sans',sans-serif; cursor:pointer; }
        button:disabled { opacity:.45; cursor:not-allowed; }
      `}</style>
    </div>
  )
}