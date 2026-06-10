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
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [productName, setProductName] = useState('')
  const [dose, setDose] = useState('')
  const [eppoCode, setEppoCode] = useState('')
  const [bbchStage, setBbchStage] = useState('')

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoUri(URL.createObjectURL(file))
      setPhotoFile(file)
    }
  }

  async function uploadPhoto(): Promise<string | null> {
    if (!photoFile) return null
    try {
      const form = new FormData()
      form.append('file', photoFile, photoFile.name)
      form.append('folder', 'tasks/logs')
      const res = await fetch('/api/blob/upload', { method: 'POST', body: form })
      if (!res.ok) return null
      const data = (await res.json()) as { url?: string }
      return data.url ?? null
    } catch {
      return null
    }
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      const photo_url = await uploadPhoto()
      await fetch(`/api/tasks/${task.id}/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applied_by: WORKER_NAME,
          zone_id: task.zone_id,
          photo_url: photo_url ?? undefined,
          product_name: productName || undefined,
          dose: dose || undefined,
          eppo_code: eppoCode || undefined,
          bbch_stage: bbchStage || undefined,
        }),
      })
      onSubmitted()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Fixed overlay — always anchored to viewport, not a positioned ancestor */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 60,
          background: 'rgba(14,15,12,.42)',
          backdropFilter: 'blur(2px)',
        }}
      />
      <div
        style={{
          position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 61,
          background: 'var(--canvas)',
          borderRadius: '28px 28px 0 0',
          boxShadow: '0 -8px 40px rgba(14,15,12,.18)',
          maxHeight: '92%',
          display: 'flex', flexDirection: 'column',
          animation: 'sheetUp .36s cubic-bezier(.22,.61,.36,1) both',
        }}
      >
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

            {/* P3 compliance fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 12, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Product name</label>
                <input
                  className="input"
                  placeholder={task.product}
                  value={productName}
                  onChange={e => setProductName(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 12, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Dose</label>
                  <input
                    className="input"
                    placeholder="e.g. 1.5 L/ha"
                    value={dose}
                    onChange={e => setDose(e.target.value)}
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 12, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '.04em' }}>EPPO code</label>
                  <input
                    className="input"
                    placeholder="e.g. BOTCIN"
                    value={eppoCode}
                    onChange={e => setEppoCode(e.target.value)}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 12, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '.04em' }}>BBCH growth stage</label>
                <input
                  className="input"
                  placeholder="e.g. BBCH 39"
                  value={bbchStage}
                  onChange={e => setBbchStage(e.target.value)}
                />
              </div>
            </div>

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
