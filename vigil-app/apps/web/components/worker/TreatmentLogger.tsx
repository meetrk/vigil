'use client'

import { useRef, useState } from 'react'
import { Icon } from './icons'
import type { TreatmentTask } from '@vigil/types'

interface TreatmentLoggerProps {
  task: TreatmentTask
  zoneLabel: string
  onClose: () => void
  onSubmitted: () => void
}

const WORKER_NAME = 'Meet'

export function TreatmentLogger({ task, zoneLabel, onClose, onSubmitted }: TreatmentLoggerProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setPhotoUri(URL.createObjectURL(file))
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      await fetch(`/api/tasks/${task.id}/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applied_by: WORKER_NAME,
          zone_id: task.zone_id,
        }),
      })
      onSubmitted()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <div className="sheet-scroll">
          <div className="fade-up">
            <div className="eyebrow" style={{ marginBottom: 4 }}>Treatment Log</div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 21,
                marginTop: 4,
                marginBottom: 4,
              }}
            >
              {zoneLabel}
            </h3>
            <p style={{ color: 'var(--body)', fontSize: 14, marginBottom: 20 }}>
              {task.product}
            </p>

            {/* Photo section */}
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${photoUri ? 'var(--positive)' : 'var(--canvas-line)'}`,
                borderRadius: 'var(--r-xl)',
                height: 140,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: 'pointer',
                overflow: 'hidden',
                background: photoUri ? 'var(--positive-pale)' : 'var(--canvas-soft)',
                transition: 'border-color .2s',
                position: 'relative',
              }}
            >
              {photoUri ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUri}
                    alt="treatment"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 8,
                      right: 8,
                      background: 'rgba(0,0,0,.5)',
                      color: '#fff',
                      fontSize: 12,
                      padding: '4px 10px',
                      borderRadius: 99,
                    }}
                  >
                    Tap to retake
                  </div>
                </>
              ) : (
                <>
                  <Icon name="camera" size={28} style={{ color: 'var(--mute)' }} />
                  <span style={{ fontSize: 14, color: 'var(--body)' }}>Add photo (optional)</span>
                </>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={handlePhoto}
            />

            {/* Auto timestamp */}
            <div
              style={{
                marginTop: 16,
                fontSize: 13,
                color: 'var(--mute)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon name="clock" size={14} />
              {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · {WORKER_NAME}
            </div>

            <button
              className="btn btn-primary"
              style={{ marginTop: 20 }}
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? 'Submitting…' : 'Submit Treatment Log'}
              {!submitting && <Icon name="check" size={18} />}
            </button>

            <button
              className="btn btn-ghost"
              style={{ marginTop: 8 }}
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
