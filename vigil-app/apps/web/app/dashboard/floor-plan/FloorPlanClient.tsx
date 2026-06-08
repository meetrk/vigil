'use client'

import { useRef, useState } from 'react'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'
import { ZoneDetailPanel } from '@/components/dashboard/ZoneDetailPanel'
import { TaskComposer } from '@/components/dashboard/TaskComposer'
import { Toast } from '@/components/dashboard/Toast'
import { Icon } from '@/components/dashboard/Icons'

function buildDemoZones(): Zone[] {
  const COLS = 7, ROWS = 6
  const zones: Zone[] = []
  for (let i = 0; i < COLS * ROWS; i++) {
    const num = i + 1
    const col = i % COLS, row = Math.floor(i / COLS)
    const padX = 3, padY = 4, gapX = 1.2, gapY = 2
    const w = (100 - padX * 2 - gapX * (COLS - 1)) / COLS
    const h = (100 - padY * 2 - gapY * (ROWS - 1)) / ROWS
    zones.push({
      id: `z${num}`,
      greenhouse_id: 'demo',
      floor_plan_id: 'demo',
      label: `Row ${num}`,
      tag_code: `GH-A-${String(num).padStart(2, '0')}`,
      x: padX + col * (w + gapX),
      y: padY + row * (h + gapY),
      w, h,
    } as Zone)
  }
  return zones
}

const DEMO_RISK: Record<string, number> = {
  z42: 87, z14: 78, z9: 61, z27: 54, z31: 47, z5: 41, z22: 34, z18: 28,
}
function demoRisk(zoneId: string): number {
  return DEMO_RISK[zoneId] ?? (5 + ((parseInt(zoneId.replace('z', '')) * 37) % 22))
}
function riskBand(score: number): 'high' | 'med' | 'low' {
  return score >= 70 ? 'high' : score >= 40 ? 'med' : 'low'
}
function riskFill(band: 'high' | 'med' | 'low'): string {
  return band === 'high' ? 'rgba(239,68,68,0.14)' : band === 'med' ? 'rgba(245,158,11,0.14)' : 'rgba(22,163,74,0.12)'
}
function riskBorder(band: 'high' | 'med' | 'low'): string {
  return band === 'high' ? '#ef4444' : band === 'med' ? '#f59e0b' : '#22c55e'
}
function riskTextColor(band: 'high' | 'med' | 'low'): string {
  return band === 'high' ? '#ef4444' : band === 'med' ? '#d97706' : '#16a34a'
}

interface FloorPlanClientProps {
  zones: Zone[]
  detections: Detection[]
  tasks: TreatmentTask[]
  logs: TreatmentLog[]
}

export function FloorPlanClient({ zones: dbZones, detections, tasks, logs }: FloorPlanClientProps) {
  const demoMode = dbZones.length === 0
  const zones    = demoMode ? buildDemoZones() : dbZones

  const [selectedZone, setSelectedZone]   = useState<Zone | null>(null)
  const [composerOpen, setComposerOpen]   = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{ zoneId?: string; pest?: string }>({})
  const [layers, setLayers]   = useState({ detections: true, treatments: true })
  const [toast, setToast]     = useState<{ message: string } | null>(null)
  const [dragOver, setDragOver]   = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [zoom, setZoom]       = useState(1)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mapRef       = useRef<HTMLDivElement>(null)

  const zonesSorted  = [...zones].sort((a, b) => demoRisk(b.id) - demoRisk(a.id))
  const flaggedCount = zones.filter((z) => demoRisk(z.id) >= 40).length

  function openComposer(prefill: { zoneId?: string; pest?: string }) {
    setSelectedZone(null)
    setComposerPrefill(prefill)
    setComposerOpen(true)
  }

  async function uploadFloorPlan(file: File) {
    if (!file.type.startsWith('image/')) { setUploadError('Please upload a JPG or PNG image.'); return }
    setUploading(true); setUploadError(null)
    try {
      const form = new FormData()
      form.append('image', file)
      const res = await fetch('/api/floor-plan/upload', { method: 'POST', body: form })
      if (!res.ok) throw new Error()
      const data = await res.json() as { zones: unknown[] }
      setToast({ message: `Floor plan uploaded · ${data.zones.length} zones extracted` })
      window.location.reload()
    } catch {
      setUploadError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="content-inner">
      {/* Page header */}
      <div className="page-head">
        <div>
          <div className="page-title">Floor Plan</div>
          <div className="page-sub">
            Greenhouse A · {zones.length} rows mapped · {flaggedCount} zones flagged
            {demoMode && <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--mute)', fontStyle: 'italic' }}>Demo layout — upload your plan to replace</span>}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => openComposer({})}>
          <Icon name="plus" size={16} /> Assign task
        </button>
      </div>

      {/* Full-width map card */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16 }}>
        {/* Map toolbar */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
          borderBottom: '1px solid var(--border)', background: 'var(--canvas)',
        }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Greenhouse A
          </span>
          <div style={{ flex: 1 }} />
          {/* Layer toggles */}
          {(['detections', 'treatments'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 12px', borderRadius: 'var(--r-pill)',
                border: '1px solid var(--border)',
                background: layers[key] ? 'var(--ink-deep)' : 'var(--canvas)',
                color: layers[key] ? 'var(--primary)' : 'var(--body)',
                fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
                transition: 'all .14s',
              }}
            >
              <span style={{
                width: 7, height: 7, borderRadius: 99,
                background: layers[key] ? 'var(--primary)' : 'var(--border-strong)',
              }} />
              {key === 'detections' ? 'Detections' : 'Treatments'}
            </button>
          ))}
          {/* Zoom controls */}
          <div style={{ display: 'flex', gap: 4, marginLeft: 4 }}>
            <button
              className="tb-icon-btn"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
              title="Zoom out"
              style={{ width: 32, height: 32, fontSize: 17, fontWeight: 700 }}
            >−</button>
            <span style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 44, fontSize: 12.5, fontWeight: 700, color: 'var(--body)',
              fontFamily: 'var(--font-mono, monospace)',
            }}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              className="tb-icon-btn"
              onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(1)))}
              title="Zoom in"
              style={{ width: 32, height: 32, fontSize: 17, fontWeight: 700 }}
            >+</button>
            <button
              className="tb-icon-btn"
              onClick={() => setZoom(1)}
              title="Reset zoom"
              style={{ width: 32, height: 32, fontSize: 11, fontWeight: 700 }}
            >1×</button>
          </div>
        </div>

        {/* Scrollable map area */}
        <div
          ref={mapRef}
          style={{
            overflow: 'auto', background: 'var(--map-bg)',
            cursor: 'default', position: 'relative',
          }}
        >
          {/* Inner map that scales with zoom */}
          <div
            style={{
              position: 'relative',
              width: `${zoom * 100}%`,
              aspectRatio: '16 / 7',
              minWidth: '100%',
              backgroundImage: 'linear-gradient(rgba(0,0,0,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.055) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Zones */}
            {zones.map((z) => {
              if (z.x == null) return null
              const score  = demoRisk(z.id)
              const band   = riskBand(score)
              const isSel  = selectedZone?.id === z.id
              return (
                <div
                  key={z.id}
                  onClick={() => setSelectedZone(isSel ? null : z)}
                  style={{
                    position: 'absolute',
                    left: z.x + '%', top: z.y + '%',
                    width: (z.w ?? 12) + '%', height: (z.h ?? 14) + '%',
                    background: riskFill(band),
                    border: `1.5px solid ${riskBorder(band)}`,
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isSel ? `0 0 0 2px var(--ink-deep), 0 4px 12px rgba(0,0,0,0.12)` : '0 1px 3px rgba(0,0,0,0.06)',
                    transition: 'box-shadow .14s, transform .12s',
                    transform: isSel ? 'scale(1.03)' : undefined,
                    zIndex: isSel ? 3 : 1,
                  }}
                >
                  <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink)', lineHeight: 1 }}>
                      {z.label.replace('Row ', '')}
                    </div>
                    <div style={{ fontSize: 9.5, fontWeight: 600, color: riskTextColor(band), marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {band}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Legend — bottom-left overlay */}
            <div className="map-legend">
              {[['#ef4444', 'High risk'], ['#f59e0b', 'Medium'], ['#22c55e', 'Low']].map(([c, l]) => (
                <span className="lg" key={l}><span className="sw" style={{ background: c }} />{l}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: zone list + upload */}
      <div className="row-70-30" style={{ alignItems: 'start' }}>
        {/* Zone list */}
        <div className="card" style={{ padding: 18 }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div className="sec-title">All Zones</div>
            <span style={{ fontSize: 12.5, color: 'var(--mute)', fontWeight: 600 }}>{zones.length} zones · {flaggedCount} flagged</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
            {zonesSorted.map((z) => {
              const score = demoRisk(z.id)
              const band  = riskBand(score)
              const isSel = selectedZone?.id === z.id
              return (
                <div
                  key={z.id}
                  className="zone-list-row"
                  onClick={() => setSelectedZone(isSel ? null : z)}
                  style={{
                    cursor: 'pointer',
                    background: isSel ? 'var(--primary-soft)' : undefined,
                    border: `1px solid ${isSel ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 10,
                  }}
                >
                  <div className="zl-left">
                    <span
                      className="zl-tag"
                      style={{ background: riskBorder(band), fontSize: 10, color: '#fff', minWidth: 28, textAlign: 'center' }}
                    >
                      {z.label.replace('Row ', '')}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{z.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--mute)', fontFamily: 'monospace' }}>{z.tag_code}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: riskBorder(band), textTransform: 'uppercase' }}>
                    {band}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Upload + layers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Upload dropzone */}
          <div
            className={'card dropzone' + (dragOver ? ' over' : '')}
            style={{ padding: '22px 18px', gap: 8 }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) uploadFloorPlan(f) }}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="dz-ic" style={{ width: 42, height: 42 }}>
              {uploading
                ? <div style={{ width: 22, height: 22, border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: 99, animation: 'spin .8s linear infinite' }} />
                : <Icon name="upload" size={20} />}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>
              {uploading ? 'Extracting zones…' : 'Upload floor plan'}
            </div>
            <p style={{ fontSize: 12, color: uploadError ? 'var(--risk-high)' : 'var(--mute)', margin: 0 }}>
              {uploadError ?? 'JPG or PNG · overhead angle'}
            </p>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFloorPlan(f) }} />
          </div>

          {/* Quick assign */}
          <button className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={() => openComposer({})}>
            <Icon name="plus" size={16} /> Assign task to zone
          </button>
        </div>
      </div>

      {selectedZone && (
        <ZoneDetailPanel
          zone={selectedZone}
          detections={detections}
          logs={logs}
          tasks={tasks}
          onClose={() => setSelectedZone(null)}
          onAssignTask={() => openComposer({ zoneId: selectedZone.id })}
        />
      )}

      {composerOpen && (
        <TaskComposer
          zones={zones}
          prefillZoneId={composerPrefill.zoneId}
          prefillPest={composerPrefill.pest}
          onClose={() => setComposerOpen(false)}
          onSuccess={(w) => setToast({ message: `Task assigned to ${w}` })}
        />
      )}

      {toast && <Toast message={toast.message} onDismiss={() => setToast(null)} />}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
