'use client'

import './page.css'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

type Charity = { id: string; name: string; slug: string; description: string | null; is_featured: boolean; is_active: boolean; sort_order: number }
type Form    = { name: string; slug: string; description: string; logo_url: string; website_url: string; is_featured: boolean }

const EMPTY: Form = { name: '', slug: '', description: '', logo_url: '', website_url: '', is_featured: false }

export default function AdminCharitiesPage() {
  const supabase = createClient()

  const [charities, setCharities] = useState<Charity[]>([])
  const [loading,   setLoading]   = useState(true)
  const [form,      setForm]      = useState<Form>(EMPTY)
  const [editId,    setEditId]    = useState<string | null>(null)
  const [saving,    setSaving]    = useState(false)
  const [showForm,  setShowForm]  = useState(false)
  const [error,     setError]     = useState('')
  const [success,   setSuccess]   = useState('')

  const load = useCallback(async () => {
    const { data } = await supabase.from('charities').select('*').order('sort_order')
    setCharities(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { load() }, [load])

  function openCreate() { setForm(EMPTY); setEditId(null); setShowForm(true); setError('') }

  function openEdit(c: Charity) {
    setForm({ name: c.name, slug: c.slug, description: c.description ?? '', logo_url: '', website_url: '', is_featured: c.is_featured })
    setEditId(c.id); setShowForm(true); setError('')
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError('')
    const payload = { name: form.name, slug: form.slug, description: form.description || null, is_featured: form.is_featured }
    let err
    if (editId) {
      const res = await supabase.from('charities').update(payload).eq('id', editId)
      err = res.error
    } else {
      const res = await supabase.from('charities').insert({ ...payload, is_active: true, sort_order: charities.length + 1 })
      err = res.error
    }
    setSaving(false)
    if (err) { setError(err.message); return }
    setSuccess(editId ? 'Charity updated.' : 'Charity created.')
    setShowForm(false)
    await load()
    setTimeout(() => setSuccess(''), 3000)
  }

  async function toggleActive(id: string, current: boolean) {
    await supabase.from('charities').update({ is_active: !current }).eq('id', id)
    await load()
  }

  async function toggleFeatured(id: string, current: boolean) {
    await supabase.from('charities').update({ is_featured: !current }).eq('id', id)
    await load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this charity? This cannot be undone.')) return
    await supabase.from('charities').delete().eq('id', id)
    await load()
  }

  function handleNameChange(name: string) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    setForm(f => ({ ...f, name, slug: editId ? f.slug : slug }))
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Charities</h1>
          <p className="sub-text">{charities.filter(c => c.is_active).length} active · {charities.filter(c => c.is_featured).length} featured</p>
        </div>
        <button className="add-btn" onClick={openCreate}>+ Add charity</button>
      </div>

      {success && <div className="success-bar">✓ {success}</div>}

      {showForm && (
        <div className="overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">{editId ? 'Edit charity' : 'Add charity'}</div>
            <form onSubmit={handleSave} className="modal-form">
              <div className="field">
                <label>Name</label>
                <input type="text" required value={form.name} onChange={e => handleNameChange(e.target.value)} />
              </div>

              <div className="field">
                <label>Slug</label>
                <input type="text" required value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
              </div>

              <div className="field">
                <label>Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>

              <div className="toggle-row">
                <label className="toggle-label">
                  <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} />
                  Featured
                </label>
              </div>

              {error && <div className="error-msg">{error}</div>}

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="submit-btn" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-card">
        <table className="data-table">
          <tbody>
            {charities.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}