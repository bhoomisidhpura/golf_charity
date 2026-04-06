'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

type Charity = { id: string; name: string; slug: string; description: string | null; is_featured: boolean }

export default function CharityPage() {
  const supabase = createClient()

  const [charities,    setCharities]    = useState<Charity[]>([])
  const [selectedId,   setSelectedId]   = useState<string | null>(null)
  const [pct,          setPct]          = useState(10)
  const [originalId,   setOriginalId]   = useState<string | null>(null)
  const [originalPct,  setOriginalPct]  = useState(10)
  const [saving,       setSaving]       = useState(false)
  const [success,      setSuccess]      = useState(false)
  const [contribs,     setContribs]     = useState<any[]>([])

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [charitiesRes, profileRes, contribRes] = await Promise.all([
      supabase.from('charities').select('id,name,slug,description,is_featured').eq('is_active', true).order('sort_order'),
      supabase.from('profiles').select('charity_id,charity_pct').eq('id', user.id).single(),
      supabase.from('charity_contributions').select('amount_pence,period_start,charities(name)').eq('user_id', user.id).order('period_start', { ascending: false }).limit(6),
    ])

    setCharities(charitiesRes.data ?? [])
    if (profileRes.data) {
      setSelectedId(profileRes.data.charity_id)
      setPct(profileRes.data.charity_pct)
      setOriginalId(profileRes.data.charity_id)
      setOriginalPct(profileRes.data.charity_pct)
    }
    setContribs(contribRes.data ?? [])
  }, [supabase])

  useEffect(() => { load() }, [load])

  async function handleSave() {
    setSaving(true); setSuccess(false)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('profiles').update({
      charity_id:  selectedId,
      charity_pct: pct,
    }).eq('id', user.id)

    setOriginalId(selectedId); setOriginalPct(pct)
    setSaving(false); setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  const totalDonated = contribs.reduce((a, c) => a + c.amount_pence, 0) / 100
  const isDirty = selectedId !== originalId || pct !== originalPct

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My charity</h1>
          <p className="sub-text">Your donation goes to this cause every month</p>
        </div>
        {isDirty && (
          <button className="save-btn" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : 'Save changes'}
          </button>
        )}
      </div>

      {success && <div className="success-bar">✓ Charity preferences saved</div>}

      {/* Total donated */}
      <div className="donated-card">
        <div className="donated-label">Total donated through Fairway</div>
        <div className="donated-amount">£{totalDonated.toFixed(2)}</div>
        <div className="donated-sub">Across {contribs.length} contribution{contribs.length !== 1 ? 's' : ''}</div>
      </div>

      {/* Percentage slider */}
      <div className="pct-panel">
        <div className="pct-header">
          <div>
            <div className="pct-title">Donation percentage</div>
            <div className="pct-sub">Minimum 10% of your subscription</div>
          </div>
          <div className="pct-value">{pct}%</div>
        </div>
        <input
          type="range" min={10} max={50} step={1}
          value={pct} onChange={e => setPct(Number(e.target.value))}
          className="slider"
        />
        <div className="slider-labels"><span>10% (min)</span><span>50% (max)</span></div>
      </div>

      {/* Charity picker */}
      <div className="section-label">Choose your charity</div>
      <div className="charity-grid">
        {charities.map(c => (
          <button
            key={c.id}
            className={`charity-card ${selectedId === c.id ? 'selected' : ''}`}
            onClick={() => setSelectedId(c.id)}
          >
            {c.is_featured && <div className="featured-badge">Featured</div>}
            <div className="charity-name">{c.name}</div>
            {c.description && <div className="charity-desc">{c.description}</div>}
            <div className={`check-ring ${selectedId === c.id ? 'show' : ''}`}>✓</div>
          </button>
        ))}
      </div>

      {/* Contribution history */}
      {contribs.length > 0 && (
        <div className="history-panel">
          <div className="history-title">Contribution history</div>
          <div className="history-list">
            {contribs.map((c, i) => (
              <div key={i} className="history-row">
                <div className="history-charity">{(c.charities as any)?.name ?? '—'}</div>
                <div className="history-period">
                  {new Date(c.period_start).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                </div>
                <div className="history-amount">£{(c.amount_pence / 100).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .page { animation:fadeUp .35s ease both; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }

        .page-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:20px; }
        h1 { font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:#f0ede6; margin:0 0 4px; }
        .sub-text { font-size:13px; color:rgba(240,237,230,.4); margin:0; }

        .save-btn { background:#5cffa0; color:#0c0c0c; border:none; border-radius:8px; padding:10px 20px; font-size:13px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; display:flex; align-items:center; justify-content:center; min-width:120px; height:40px; }
        .save-btn:disabled { opacity:.5; cursor:not-allowed; }
        .spinner { width:15px; height:15px; border:2px solid rgba(12,12,12,.3); border-top-color:#0c0c0c; border-radius:50%; animation:spin .7s linear infinite; }
        @keyframes spin { to{transform:rotate(360deg)} }

        .success-bar { background:rgba(92,255,160,.08); border:1px solid rgba(92,255,160,.2); color:#5cffa0; border-radius:8px; padding:11px 14px; font-size:13px; margin-bottom:20px; }

        .donated-card { background:rgba(92,255,160,.05); border:1px solid rgba(92,255,160,.15); border-radius:12px; padding:22px; margin-bottom:16px; }
        .donated-label { font-size:11px; text-transform:uppercase; letter-spacing:.07em; color:rgba(92,255,160,.6); margin-bottom:8px; }
        .donated-amount { font-family:'Playfair Display',serif; font-size:36px; font-weight:700; color:#5cffa0; margin-bottom:4px; }
        .donated-sub { font-size:12px; color:rgba(92,255,160,.5); }

        .pct-panel { background:#161616; border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:22px; margin-bottom:20px; }
        .pct-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px; }
        .pct-title { font-size:14px; font-weight:600; color:#f0ede6; margin-bottom:3px; }
        .pct-sub   { font-size:12px; color:rgba(240,237,230,.4); }
        .pct-value { font-family:'Playfair Display',serif; font-size:32px; font-weight:700; color:#5cffa0; }
        .slider { width:100%; accent-color:#5cffa0; cursor:pointer; display:block; }
        .slider-labels { display:flex; justify-content:space-between; font-size:11px; color:rgba(240,237,230,.3); margin-top:6px; }

        .section-label { font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:.08em; color:rgba(240,237,230,.4); margin-bottom:12px; }

        .charity-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:10px; margin-bottom:24px; }
        .charity-card {
          position:relative; text-align:left;
          background:#161616; border:1px solid rgba(255,255,255,.07);
          border-radius:12px; padding:18px; cursor:pointer;
          transition:border-color .2s, background .2s;
        }
        .charity-card.selected { border-color:#5cffa0; background:rgba(92,255,160,.05); }
        .charity-card:hover:not(.selected) { border-color:rgba(255,255,255,.15); }

        .featured-badge { display:inline-block; font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:.07em; background:rgba(239,159,39,.12); color:#EF9F27; padding:2px 8px; border-radius:100px; margin-bottom:8px; }
        .charity-name { font-size:14px; font-weight:600; color:#f0ede6; margin-bottom:6px; }
        .charity-desc { font-size:12px; color:rgba(240,237,230,.4); line-height:1.5; }
        .check-ring { position:absolute; top:14px; right:14px; width:20px; height:20px; border-radius:50%; background:#5cffa0; color:#0c0c0c; font-size:10px; font-weight:700; display:flex; align-items:center; justify-content:center; opacity:0; transition:opacity .2s; }
        .check-ring.show { opacity:1; }

        .history-panel { background:#161616; border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:20px; }
        .history-title { font-size:13px; font-weight:600; color:#f0ede6; margin-bottom:14px; }
        .history-list { display:flex; flex-direction:column; gap:0; }
        .history-row { display:flex; align-items:center; padding:10px 0; border-bottom:1px solid rgba(255,255,255,.05); }
        .history-row:last-child { border-bottom:none; }
        .history-charity { flex:1; font-size:13px; color:#f0ede6; }
        .history-period  { font-size:12px; color:rgba(240,237,230,.4); margin-right:20px; }
        .history-amount  { font-size:13px; font-weight:600; color:#5cffa0; }
      `}</style>
    </div>
  )
}