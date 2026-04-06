'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

type Score = { id: string; points: number; played_on: string }

export default function ScoresPage() {
  const [scores,   setScores]  = useState<Score[]>([])
  const [loading,  setLoading] = useState(true)
  const [saving,   setSaving]  = useState(false)
  const [points,   setPoints]  = useState('')
  const [date,     setDate]    = useState(new Date().toISOString().split('T')[0])
  const [error,    setError]   = useState('')
  const [success,  setSuccess] = useState('')

  const supabase = createClient()

  const fetchScores = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('scores')
      .select('id, points, played_on')
      .eq('user_id', user.id)
      .order('played_on', { ascending: false })
    setScores(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchScores() }, [fetchScores])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSuccess('')
    const pts = Number(points)
    if (!pts || pts < 1 || pts > 45) { setError('Score must be between 1 and 45.'); return }
    if (!date) { setError('Please select a date.'); return }

    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: insertError } = await supabase.from('scores').insert({
      user_id: user.id, points: pts, played_on: date,
    })

    setSaving(false)
    if (insertError) { setError(insertError.message); return }

    setPoints(''); setSuccess('Score added!')
    await fetchScores()
    setTimeout(() => setSuccess(''), 2500)
  }

  async function handleDelete(id: string) {
    await supabase.from('scores').delete().eq('id', id)
    await fetchScores()
  }

  const avgScore  = scores.length ? (scores.reduce((a, s) => a + s.points, 0) / scores.length).toFixed(1) : '—'
  const eligible  = scores.length >= 5
  const today     = new Date().toISOString().split('T')[0]

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My scores</h1>
          <p className="sub-text">Stableford format · rolling 5 scores · range 1–45</p>
        </div>
        <div className={`elig-badge ${eligible ? 'yes' : 'no'}`}>
          {eligible ? '✓ Draw eligible' : `${5 - scores.length} score${5 - scores.length !== 1 ? 's' : ''} needed`}
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-row">
        <div className="mini-stat">
          <span className="mini-label">Scores</span>
          <span className="mini-val">{scores.length}/5</span>
        </div>
        <div className="mini-stat">
          <span className="mini-label">Average</span>
          <span className="mini-val">{avgScore}</span>
        </div>
        <div className="mini-stat">
          <span className="mini-label">Best</span>
          <span className="mini-val">{scores.length ? Math.max(...scores.map(s => s.points)) : '—'}</span>
        </div>
        <div className="mini-stat">
          <span className="mini-label">Latest</span>
          <span className="mini-val">{scores[0] ? new Date(scores[0].played_on).toLocaleDateString('en-GB', { day:'numeric', month:'short' }) : '—'}</span>
        </div>
      </div>

      <div className="two-col">
        {/* Score list */}
        <div className="panel">
          <h2 className="panel-title">Your last 5 scores</h2>
          {loading ? (
            <div className="loading-rows">
              {[1,2,3].map(i => <div key={i} className="skeleton-row" />)}
            </div>
          ) : scores.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">◎</div>
              <p>No scores yet. Add your first round to get started.</p>
            </div>
          ) : (
            <div className="score-list">
              {scores.map((s, i) => (
                <div key={s.id} className="score-card">
                  <div className="score-rank">#{i + 1}</div>
                  <div className="score-info">
                    <div className="score-pts-big">{s.points}<span className="pts-label"> pts</span></div>
                    <div className="score-date-txt">
                      {new Date(s.played_on).toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short', year:'numeric' })}
                    </div>
                  </div>
                  <div className="score-bar-col">
                    <div className="score-bar-bg">
                      <div className="score-bar-fill" style={{ height: `${(s.points / 45) * 100}%` }} />
                    </div>
                  </div>
                  <button className="del-btn" onClick={() => handleDelete(s.id)} title="Remove score">✕</button>
                </div>
              ))}
              {scores.length >= 5 && (
                <p className="rolling-note">Adding a new score will automatically remove the oldest.</p>
              )}
            </div>
          )}
        </div>

        {/* Add score form */}
        <div className="panel">
          <h2 className="panel-title">Add a score</h2>
          <form onSubmit={handleAdd} className="form">
            <div className="field">
              <label>Stableford points</label>
              <div className="pts-input-wrap">
                <input
                  type="number" min={1} max={45} required
                  value={points} onChange={e => setPoints(e.target.value)}
                  placeholder="e.g. 36"
                  className="pts-input"
                />
                <span className="pts-suffix">/ 45</span>
              </div>
              {/* Visual slider */}
              <input
                type="range" min={1} max={45} value={points || 0}
                onChange={e => setPoints(e.target.value)}
                className="range-slider"
              />
              <div className="range-labels"><span>1</span><span>23</span><span>45</span></div>
            </div>

            <div className="field">
              <label>Date played</label>
              <input
                type="date" required
                max={today}
                value={date} onChange={e => setDate(e.target.value)}
                className="date-input"
              />
            </div>

            {/* Stableford guide */}
            <div className="guide">
              <div className="guide-title">Stableford points guide</div>
              <div className="guide-rows">
                {[['Eagle (2 under)','4'],['Birdie (1 under)','3'],['Par','2'],['Bogey (1 over)','1'],['Double bogey+','0']].map(([label, pts]) => (
                  <div key={label} className="guide-row">
                    <span>{label}</span><span className="guide-pts">{pts} pts</span>
                  </div>
                ))}
              </div>
            </div>

            {error   && <div className="msg error">{error}</div>}
            {success && <div className="msg success">{success}</div>}

            <button type="submit" className="submit-btn" disabled={saving}>
              {saving ? <span className="spinner" /> : '+ Add score'}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .page { animation:fadeUp .35s ease both; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }

        .page-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:20px; }
        h1 { font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:#f0ede6; margin:0 0 4px; }
        .sub-text { font-size:13px; color:rgba(240,237,230,.4); margin:0; }

        .elig-badge { font-size:12px; font-weight:600; padding:7px 14px; border-radius:100px; white-space:nowrap; }
        .elig-badge.yes { background:rgba(92,255,160,.1); color:#5cffa0; border:1px solid rgba(92,255,160,.2); }
        .elig-badge.no  { background:rgba(239,159,39,.1); color:#EF9F27; border:1px solid rgba(239,159,39,.2); }

        .stats-row { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:20px; }
        .mini-stat { background:#161616; border:1px solid rgba(255,255,255,.07); border-radius:10px; padding:14px 16px; }
        .mini-label { display:block; font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:rgba(240,237,230,.35); margin-bottom:6px; }
        .mini-val { font-size:22px; font-weight:700; color:#f0ede6; font-family:'Playfair Display',serif; }

        .two-col { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        @media(max-width:900px){ .two-col{grid-template-columns:1fr} }

        .panel { background:#161616; border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:24px; }
        .panel-title { font-size:15px; font-weight:600; color:#f0ede6; margin:0 0 18px; }

        /* Score cards */
        .score-list { display:flex; flex-direction:column; gap:8px; }
        .score-card { display:flex; align-items:center; gap:12px; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06); border-radius:10px; padding:14px; }
        .score-rank { font-size:11px; color:rgba(240,237,230,.25); width:20px; }
        .score-info { flex:1; }
        .score-pts-big { font-size:20px; font-weight:700; color:#f0ede6; line-height:1; }
        .pts-label { font-size:12px; color:rgba(240,237,230,.4); }
        .score-date-txt { font-size:11px; color:rgba(240,237,230,.35); margin-top:3px; }
        .score-bar-col { width:24px; display:flex; align-items:flex-end; }
        .score-bar-bg { width:8px; height:40px; background:rgba(255,255,255,.06); border-radius:4px; overflow:hidden; }
        .score-bar-fill { width:100%; background:#5cffa0; border-radius:4px; transition:height .4s; }
        .del-btn { background:none; border:none; color:rgba(240,237,230,.2); font-size:12px; cursor:pointer; padding:4px 8px; border-radius:6px; transition:all .2s; }
        .del-btn:hover { color:#ff8080; background:rgba(255,80,80,.08); }
        .rolling-note { font-size:11px; color:rgba(240,237,230,.3); text-align:center; margin-top:8px; }

        /* Skeleton */
        .loading-rows { display:flex; flex-direction:column; gap:8px; }
        .skeleton-row { height:66px; background:rgba(255,255,255,.04); border-radius:10px; animation:pulse 1.2s ease-in-out infinite; }
        @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:.8} }

        /* Empty */
        .empty { text-align:center; padding:32px 0; }
        .empty-icon { font-size:32px; color:rgba(240,237,230,.15); margin-bottom:12px; }
        .empty p { font-size:13px; color:rgba(240,237,230,.35); }

        /* Form */
        .form { display:flex; flex-direction:column; gap:18px; }
        .field { display:flex; flex-direction:column; gap:7px; }
        .field label { font-size:12px; font-weight:500; text-transform:uppercase; letter-spacing:.07em; color:rgba(240,237,230,.45); }

        .pts-input-wrap { display:flex; align-items:center; gap:10px; }
        .pts-input {
          flex:1; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1);
          border-radius:9px; padding:13px 16px; font-size:22px; font-weight:700;
          color:#f0ede6; font-family:'Playfair Display',serif; outline:none;
          transition:border-color .2s;
        }
        .pts-input:focus { border-color:rgba(92,255,160,.5); }
        .pts-suffix { font-size:16px; color:rgba(240,237,230,.25); }

        .range-slider { width:100%; accent-color:#5cffa0; cursor:pointer; margin-top:4px; }
        .range-labels { display:flex; justify-content:space-between; font-size:11px; color:rgba(240,237,230,.25); }

        .date-input {
          background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1);
          border-radius:9px; padding:12px 14px; font-size:14px; color:#f0ede6;
          font-family:'DM Sans',sans-serif; outline:none; width:100%; box-sizing:border-box;
          transition:border-color .2s; color-scheme:dark;
        }
        .date-input:focus { border-color:rgba(92,255,160,.5); }

        /* Guide */
        .guide { background:rgba(255,255,255,.03); border-radius:10px; padding:14px; }
        .guide-title { font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:rgba(240,237,230,.35); margin-bottom:10px; }
        .guide-rows { display:flex; flex-direction:column; gap:6px; }
        .guide-row { display:flex; justify-content:space-between; font-size:12px; color:rgba(240,237,230,.5); }
        .guide-pts { font-weight:600; color:rgba(240,237,230,.8); }

        .msg { padding:10px 13px; border-radius:8px; font-size:13px; }
        .msg.error   { background:rgba(255,80,80,.08); border:1px solid rgba(255,80,80,.2); color:#ff8080; }
        .msg.success { background:rgba(92,255,160,.08); border:1px solid rgba(92,255,160,.2); color:#5cffa0; }

        .submit-btn {
          background:#5cffa0; color:#0c0c0c; border:none; border-radius:9px;
          padding:13px; font-size:14px; font-weight:700; font-family:'DM Sans',sans-serif;
          cursor:pointer; display:flex; align-items:center; justify-content:center; height:46px;
          transition:opacity .2s;
        }
        .submit-btn:hover:not(:disabled){ opacity:.88; }
        .submit-btn:disabled { opacity:.5; cursor:not-allowed; }
        .spinner { width:17px; height:17px; border:2px solid rgba(12,12,12,.3); border-top-color:#0c0c0c; border-radius:50%; animation:spin .7s linear infinite; }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}