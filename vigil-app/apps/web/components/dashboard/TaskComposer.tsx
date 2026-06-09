'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Zone } from '@vigil/types'
import { Icon } from './Icons'

const WORKERS = ['Anna K.', 'Boris M.', 'Lena V.']
const PESTS = ['Botrytis cinerea', 'Spider Mites', 'Whitefly', 'Aphids', 'Other']
const TREATMENTS = [
  'Fungicide spray',
  'Biocontrol release',
  'Manual removal',
  'Irrigation adjust',
  'Sticky traps',
  'Soap spray',
]

interface TaskComposerProps {
  zones: Zone[]
  prefillZoneId?: string
  prefillPest?: string
  onClose: () => void
  onSuccess: (workerName: string) => void
}

export function TaskComposer({
  zones,
  prefillZoneId,
  prefillPest,
  onClose,
  onSuccess,
}: TaskComposerProps) {
  const [zoneId, setZoneId] = useState(prefillZoneId ?? '')
  const [pest, setPest] = useState(prefillPest ?? '')
  const [treatment, setTreatment] = useState('')
  const [worker, setWorker] = useState('')
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Lock background scroll while the modal is open (the dashboard scroller is `.content`).
  useEffect(() => {
    const scroller = document.querySelector('.content') as HTMLElement | null
    const prevContent = scroller?.style.overflow
    const prevBody = document.body.style.overflow
    if (scroller) scroller.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      if (scroller) scroller.style.overflow = prevContent ?? ''
      document.body.style.overflow = prevBody
    }
  }, [])

  const canSubmit = zoneId && pest && treatment && worker

  async function handleSubmit() {
    if (!canSubmit || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zone_id: zoneId,
          pest,
          product: treatment,
          assigned_to: worker,
          assigned_by: 'Farm Leader',
          priority,
        }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(data.error ?? 'Could not assign task. Please try again.')
      }
      onSuccess(worker)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not assign task. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Portal to <body> so the fixed, centered modal escapes the transformed `.content-inner`
  // (otherwise it anchors to the document and appears off-screen when scrolled down).
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">Assign Treatment Task</span>
          <button
            className="panel-close"
            onClick={onClose}
            style={{ width: 34, height: 34 }}
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="field">
            <label>Zone</label>
            <select
              className="select"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
            >
              <option value="">Select a zone…</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Pest / Issue</label>
            <select
              className="select"
              value={pest}
              onChange={(e) => setPest(e.target.value)}
            >
              <option value="">Select a pest…</option>
              {PESTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Treatment</label>
            <select
              className="select"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
            >
              <option value="">Select treatment…</option>
              {TREATMENTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Assign to</label>
            <select
              className="select"
              value={worker}
              onChange={(e) => setWorker(e.target.value)}
            >
              <option value="">Select worker…</option>
              {WORKERS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Priority</label>
            <div className="seg">
              <button
                className={'on' + (priority === 'normal' ? '' : '')}
                style={
                  priority === 'normal'
                    ? { background: 'var(--canvas)', color: 'var(--ink)', boxShadow: 'var(--sh-card)' }
                    : {}
                }
                onClick={() => setPriority('normal')}
                type="button"
              >
                Normal
              </button>
              <button
                style={
                  priority === 'urgent'
                    ? { background: 'var(--negative)', color: '#fff', boxShadow: 'var(--sh-card)' }
                    : {}
                }
                onClick={() => setPriority('urgent')}
                type="button"
              >
                Urgent
              </button>
            </div>
          </div>

          <div className="field">
            <label>Notes (optional)</label>
            <textarea
              className="textarea"
              placeholder="Any special instructions…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <div className="modal-foot" style={{ justifyContent: error ? 'space-between' : 'flex-end' }}>
          {error && (
            <span style={{ color: 'var(--negative)', fontSize: 13, fontWeight: 600, marginRight: 'auto' }}>
              {error}
            </span>
          )}
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            disabled={!canSubmit || loading}
            onClick={handleSubmit}
          >
            {loading ? 'Assigning…' : 'Assign Task'}
            {!loading && <Icon name="arrowright" size={16} />}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
