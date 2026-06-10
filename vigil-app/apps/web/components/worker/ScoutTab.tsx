'use client'

import { useCallback, useEffect, useState } from 'react'
import { AssignmentCard, buildAssignments, type Assignment } from './AssignmentCard'
import { QRScanScreen } from './QRScanScreen'
import { LiveWalkScreen } from './LiveWalkScreen'
import { PestSheet } from './PestSheet'
import { SuccessToast } from './SuccessToast'
import { Icon } from './icons'
import type { Zone, Detection } from '@vigil/types'

type Screen =
  | { name: 'list' }
  | { name: 'qr_scan'; assignment: Assignment }
  | { name: 'live_walk'; zone: Zone }
  | { name: 'pest_sheet'; zone: Zone; photo?: { uri: string; file: File } }
  | { name: 'success'; species: string; zoneLabel: string }

const WORKER_NAME = 'Meet'

async function uploadToBlob(file: File | Blob, folder: 'detections/photos' | 'detections/voice'): Promise<string | null> {
  try {
    const form = new FormData()
    const name = file instanceof File ? file.name : `clip-${Date.now()}.webm`
    form.append('file', file, name)
    form.append('folder', folder)
    const res = await fetch('/api/blob/upload', { method: 'POST', body: form })
    if (!res.ok) return null
    const data = (await res.json()) as { url?: string }
    return data.url ?? null
  } catch {
    return null
  }
}

export function ScoutTab() {
  const [screen, setScreen] = useState<Screen>({ name: 'list' })
  const [zones, setZones] = useState<Zone[]>([])
  const [detections, setDetections] = useState<Detection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(false)
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    try {
      const [zRes, dRes] = await Promise.all([
        fetch('/api/zones', { signal: ctrl.signal }),
        fetch('/api/detections', { signal: ctrl.signal }),
      ])
      if (!zRes.ok || !dRes.ok) throw new Error('API error')
      const [z, d] = await Promise.all([zRes.json(), dRes.json()])
      setZones(Array.isArray(z) ? z : [])
      setDetections(Array.isArray(d) ? d : [])
    } catch {
      setError(true)
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function resolveTagCode(tagCode: string): Promise<Zone | null> {
    const res = await fetch(`/api/zones?tag_code=${encodeURIComponent(tagCode)}`)
    if (!res.ok) return null
    const data = await res.json()
    return Array.isArray(data) ? data[0] ?? null : data
  }

  async function handleQRScanned(tagCode: string) {
    if (screen.name !== 'qr_scan') return
    const zone = await resolveTagCode(tagCode)
    if (zone) {
      setScreen({ name: 'live_walk', zone })
    } else {
      // Tag not found — warn and stay on scanner
      alert(`Tag "${tagCode}" not found. Check the row number.`)
    }
  }

  async function handleLogged(
    species: string,
    confidence: number,
    severity: 'low' | 'medium' | 'high',
    audio: Blob | null,
  ) {
    if (screen.name !== 'pest_sheet') return
    const zone = screen.zone
    const photo = screen.photo

    // Optimistically advance — uploads happen in the background.
    setScreen({ name: 'success', species, zoneLabel: zone.label })

    const [photoUrl, voiceNoteUrl] = await Promise.all([
      photo ? uploadToBlob(photo.file, 'detections/photos') : Promise.resolve(null),
      audio ? uploadToBlob(audio, 'detections/voice') : Promise.resolve(null),
    ])

    await fetch('/api/detections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        zone_id: zone.id,
        species,
        confidence: confidence / 100,
        severity,
        confirmed_by: WORKER_NAME,
        photo_url: photoUrl ?? undefined,
        voice_note_url: voiceNoteUrl ?? undefined,
      }),
    })

    // Auto-return to live walk after 2.5s
    setTimeout(() => {
      setScreen({ name: 'live_walk', zone })
      fetchData()
    }, 2500)
  }

  const assignments = buildAssignments(zones, detections)

  // ── Screens ──────────────────────────────────────────────────

  if (screen.name === 'list') {
    return (
      <div className="screen fade-enter" style={{ background: 'var(--canvas-soft)' }}>
        <div className="screen-head">
          <div style={{ padding: '8px 20px 0' }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Today&apos;s Assignments</div>
            <div className="largetitle">Scout</div>
            <div className="subtitle">
              {loading ? 'Loading…' : `${assignments.length} rows · sorted by risk`}
            </div>
          </div>
        </div>

        <div className="scroll-body">
          {loading ? (
            <div className="empty">
              <div className="emoji-frame" style={{ fontSize: 28 }}>🌿</div>
              <p>Loading rows…</p>
            </div>
          ) : error ? (
            <div className="empty">
              <div className="emoji-frame">
                <Icon name="alert" size={28} style={{ color: 'var(--negative)' }} />
              </div>
              <h3>Can&apos;t reach server</h3>
              <p>Make sure the dev server is running, then tap retry.</p>
              <button className="btn btn-primary btn-sm" onClick={fetchData}>Retry</button>
            </div>
          ) : assignments.length === 0 ? (
            <div className="empty">
              <div className="emoji-frame">
                <Icon name="leaf" size={32} />
              </div>
              <h3>No rows assigned</h3>
              <p>Check back after the farm leader assigns scouting tasks.</p>
            </div>
          ) : (
            <div className="stack">
              {assignments.map((a) => (
                <AssignmentCard
                  key={a.zone.id}
                  assignment={a}
                  onStart={(assignment) => setScreen({ name: 'qr_scan', assignment })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  if (screen.name === 'qr_scan') {
    return (
      <QRScanScreen
        zoneLabel={screen.assignment.zone.label}
        onScanned={handleQRScanned}
        onBack={() => setScreen({ name: 'list' })}
      />
    )
  }

  if (screen.name === 'live_walk') {
    return (
      <LiveWalkScreen
        zone={screen.zone}
        onBack={() => setScreen({ name: 'list' })}
        onFlag={(photo) => setScreen({ name: 'pest_sheet', zone: screen.zone, photo })}
      />
    )
  }

  if (screen.name === 'pest_sheet') {
    return (
      <div
        className="screen fade-enter"
        style={{ background: 'var(--canvas-soft)', position: 'relative' }}
      >
        {/* Dim background so sheet overlays are visible */}
        <LiveWalkScreen
          zone={screen.zone}
          onBack={() => setScreen({ name: 'live_walk', zone: screen.zone })}
          onFlag={() => {}}
        />
        <PestSheet
          zoneLabel={screen.zone.label}
          onClose={() => setScreen({ name: 'live_walk', zone: screen.zone })}
          onLogged={handleLogged}
        />
      </div>
    )
  }

  if (screen.name === 'success') {
    return (
      <div
        className="screen"
        style={{
          background: '#0a1a0c',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 40,
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            color: 'rgba(255,255,255,.25)',
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 99,
              background: 'rgba(46,173,75,.15)',
              display: 'grid',
              placeItems: 'center',
              color: '#2ead4b',
            }}
          >
            <Icon name="check" size={40} stroke={2.5} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#fff' }}>Detection logged</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,.4)', marginTop: 4 }}>
              Returning to walk…
            </div>
          </div>
        </div>
        <SuccessToast
          title={`${screen.species} logged`}
          subtitle={`${screen.zoneLabel} · confirmed by ${WORKER_NAME}`}
        />
      </div>
    )
  }

  return null
}
