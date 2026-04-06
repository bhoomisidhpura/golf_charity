'use client'

import './page.css'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
  const supabase = createClient()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('IE')
  const [handicap, setHandicap] = useState('')

  const [curPw, setCurPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confPw, setConfPw] = useState('')

  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')
  const [passwordErr, setPasswordErr] = useState('')

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setEmail(user.email ?? '')

    const { data } = await supabase
      .from('profiles')
      .select('full_name,phone,country,handicap')
      .eq('id', user.id)
      .single()

    if (data) {
      setFullName(data.full_name ?? '')
      setPhone(data.phone ?? '')
      setCountry(data.country ?? 'IE')
      setHandicap(data.handicap?.toString() ?? '')
    }
  }, [supabase])

  useEffect(() => { load() }, [load])

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setProfileErr('')
    setProfileMsg('')
    setProfileSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('profiles').update({
      full_name: fullName,
      phone,
      country,
      handicap: handicap ? Number(handicap) : null,
    }).eq('id', user.id)

    setProfileSaving(false)

    if (error) {
      setProfileErr(error.message)
      return
    }

    setProfileMsg('Profile updated successfully.')
    setTimeout(() => setProfileMsg(''), 3000)
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordErr('')
    setPasswordMsg('')

    if (newPw.length < 8) {
      setPasswordErr('New password must be at least 8 characters.')
      return
    }

    if (newPw !== confPw) {
      setPasswordErr('Passwords do not match.')
      return
    }

    setPasswordSaving(true)

    const { error } = await supabase.auth.updateUser({ password: newPw })

    setPasswordSaving(false)

    if (error) {
      setPasswordErr(error.message)
      return
    }

    setPasswordMsg('Password updated successfully.')
    setCurPw('')
    setNewPw('')
    setConfPw('')
    setTimeout(() => setPasswordMsg(''), 3000)
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Account settings</h1>
        <p className="sub-text">Manage your profile and security</p>
      </div>

      <div className="panel">
        <div className="panel-title">Profile information</div>
        <form onSubmit={saveProfile} className="form">
          <div className="field-row">
            <div className="field">
              <label>Full name</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>

            <div className="field">
              <label>Email address</label>
              <input value={email} disabled className="disabled" />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Phone</label>
              <input value={phone} onChange={e => setPhone(e.target.value)} />
            </div>

            <div className="field">
              <label>Country</label>
              <select value={country} onChange={e => setCountry(e.target.value)}>
                <option value="IE">Ireland</option>
                <option value="GB">United Kingdom</option>
                <option value="US">United States</option>
                <option value="AU">Australia</option>
                <option value="ZA">South Africa</option>
                <option value="CA">Canada</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Golf handicap</label>
            <input value={handicap} onChange={e => setHandicap(e.target.value)} />
          </div>

          {profileErr && <div className="msg err">{profileErr}</div>}
          {profileMsg && <div className="msg ok">{profileMsg}</div>}

          <button className="save-btn">
            {profileSaving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-title">Change password</div>

        <form onSubmit={savePassword} className="form">
          <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="New password" />
          <input type="password" value={confPw} onChange={e => setConfPw(e.target.value)} placeholder="Confirm password" />

          {passwordErr && <div className="msg err">{passwordErr}</div>}
          {passwordMsg && <div className="msg ok">{passwordMsg}</div>}

          <button className="save-btn">
            {passwordSaving ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  )
}