'use client'

import './VerifyWinPage.css'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'


export default function VerifyWinPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()

  const [winner, setWinner] = useState<any>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('winners')
        .select('id, match_type, prize_amount_pence, status, draws(title)')
        .eq('id', id)
        .single()
      setWinner(data)
    }
    load()
  }, [id, supabase])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) {
      setError('File must be under 5 MB.')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError('')
  }

  async function handleUpload() {
    if (!file || !winner) return
    setUploading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const ext = file.name.split('.').pop()
    const path = `winner-proofs/${user.id}/${id}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('winner-proofs')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('winner-proofs')
      .getPublicUrl(path)

    await supabase.from('winners').update({ proof_url: publicUrl }).eq('id', id)

    setUploading(false)
    router.push('/dashboard/winnings?proof=submitted')
  }

  if (!winner) {
    return (
      <div className="loading-shell">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Upload proof</h1>
          <p className="sub-text">Submit a screenshot to verify your win</p>
        </div>
      </div>

      <div className="win-summary">
        <div>
          <div className="win-match">{winner.match_type.replace(/_/g,' ').replace('match','-match')}</div>
          <div className="win-draw">{(winner.draws as any)?.title}</div>
        </div>
        <div className="win-prize">£{(winner.prize_amount_pence / 100).toFixed(2)}</div>
      </div>

      <div className="instructions">
        <div className="instr-title">What to upload</div>
        <ul>
          <li>Screenshot of scores</li>
          <li>Matching entry numbers</li>
          <li>PNG, JPG, WEBP — max 5 MB</li>
        </ul>
      </div>

      <div className="upload-zone" onClick={() => document.getElementById('file-input')?.click()}>
        {preview ? (
          <img src={preview} className="preview-img" />
        ) : (
          <div className="upload-prompt">
            <div className="upload-icon">↑</div>
            <div className="upload-text">Click to select a file</div>
            <div className="upload-sub">PNG, JPG, WEBP · max 5 MB</div>
          </div>
        )}
        <input id="file-input" type="file" onChange={handleFileChange} style={{ display: 'none' }} />
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="action-row">
        <button className="cancel-btn" onClick={() => router.back()}>Cancel</button>
        <button className="submit-btn" disabled={!file || uploading} onClick={handleUpload}>
          {uploading ? <span className="spinner-sm" /> : 'Submit proof'}
        </button>
      </div>
    </div>
  )
}