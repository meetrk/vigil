'use client'

import { useRef, useState, useMemo } from 'react'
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
    const coord = `${String.fromCharCode(65 + col)}${row + 1}` // e.g. A1, B1, … G6
    const padX = 3, padY = 4, gapX = 1.2, gapY = 2
    const w = (100 - padX * 2 - gapX * (COLS - 1)) / COLS
    const h = (100 - padY * 2 - gapY * (ROWS - 1)) / ROWS
    zones.push({
      id: `z${num}`,
      greenhouse_id: 'demo',
      floor_plan_id: 'demo',
      label: coord,
      tag_code: `GH-${coord}`,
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
function realZoneScore(zoneId: string, dets: Detection[]): number {
  const zd = dets.filter((d) => d.zone_id === zoneId)
  if (!zd.length) return 0
  if (zd.some((d) => d.severity === 'high'))   return 82
  if (zd.some((d) => d.severity === 'medium')) return 50
  return 18
}
/* Synthesize plausible detections for the demo layout so a clicked zone shows
   history that matches its heatmap risk score (more & hotter when risk is high). */
const DEMO_SPECIES = ['Spider mites', 'Whitefly', 'Aphids', 'Thrips', 'Botrytis', 'Powdery mildew', 'Fungus gnats']
const DEMO_WORKERS = ['Lukas M.', 'Anna B.', 'Sofia K.', 'Jonas R.']
function buildDemoDetections(zones: Zone[]): Detection[] {
  const out: Detection[] = []
  const now = Date.now(), day = 24 * 60 * 60 * 1000
  for (const z of zones) {
    const score = demoRisk(z.id)
    const n = Math.max(1, Math.round(score / 11))
    let seed = 0
    for (const ch of z.id) seed = (seed * 31 + ch.charCodeAt(0)) & 0x7fffffff
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff }
    for (let i = 0; i < n; i++) {
      const r = rnd()
      const severity: Detection['severity'] =
        score >= 70 ? (r < 0.5 ? 'high' : r < 0.85 ? 'medium' : 'low')
        : score >= 40 ? (r < 0.2 ? 'high' : r < 0.6 ? 'medium' : 'low')
        : (r < 0.1 ? 'medium' : 'low')
      const ageDays = Math.floor(rnd() * 30)
      out.push({
        id: `${z.id}-d${i}`,
        zone_id: z.id,
        confirmed_by: DEMO_WORKERS[Math.floor(rnd() * DEMO_WORKERS.length)],
        species: DEMO_SPECIES[Math.floor(rnd() * DEMO_SPECIES.length)],
        confidence: 0.7 + rnd() * 0.29,
        severity,
        photo_url: null,
        voice_note_url: null,
        ts: new Date(now - ageDays * day - Math.floor(rnd() * day)).toISOString(),
      })
    }
  }
  return out
}

/* Continuous risk heat ramp in our palette: green → lime → yellow → amber → red.
   Stops mirror --risk-low (#16a34a), --c-yellow (#eab308), --risk-med (#f59e0b)
   and --risk-high (#ef4444); interpolated for a smooth heatmap gradient. */
const HEAT_STOPS: [number, [number, number, number]][] = [
  [0.00, [ 22, 163,  74]], // green  — low
  [0.40, [132, 204,  22]], // lime-green
  [0.56, [234, 179,   8]], // yellow
  [0.70, [245, 158,  11]], // amber
  [0.85, [239,  68,  68]], // red    — high (reached by ~85 so hotspots read red)
]
function heatRgb(score: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, score / 100))
  for (let i = 1; i < HEAT_STOPS.length; i++) {
    const [a, ca] = HEAT_STOPS[i - 1]
    const [b, cb] = HEAT_STOPS[i]
    if (t <= b) {
      const k = (t - a) / (b - a || 1)
      return [0, 1, 2].map((j) => Math.round(ca[j] + (cb[j] - ca[j]) * k)) as [number, number, number]
    }
  }
  return [239, 68, 68]
}
function heatFill(score: number): string { const [r, g, b] = heatRgb(score); return `rgb(${r},${g},${b})` }
function heatBorder(score: number): string { const [r, g, b] = heatRgb(score); return `rgb(${Math.round(r * 0.8)},${Math.round(g * 0.8)},${Math.round(b * 0.8)})` }
function heatText(score: number): string {
  const [r, g, b] = heatRgb(score)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? 'var(--ink)' : '#ffffff'
}
// CSS gradient string built from the same stops — keeps the legend bar in sync with the cells.
const HEAT_GRADIENT = `linear-gradient(90deg, ${HEAT_STOPS.map(([p, c]) => `rgb(${c[0]},${c[1]},${c[2]}) ${Math.round(p * 100)}%`).join(', ')})`

interface FloorPlanClientProps {
  zones: Zone[]
  detections: Detection[]
  tasks: TreatmentTask[]
  logs: TreatmentLog[]
}

export function FloorPlanClient({ zones: dbZones, detections, tasks, logs }: FloorPlanClientProps) {
  const demoMode = dbZones.length === 0
  const zones    = useMemo(() => (demoMode ? buildDemoZones() : dbZones), [demoMode, dbZones])

  // Tight bounding box for centering — same logic as ZoneGrid
  const PAD  = 5
  const minX = zones.length ? Math.max(0,   Math.min(...zones.map(z => z.x))          - PAD) : 0
  const minY = zones.length ? Math.max(0,   Math.min(...zones.map(z => z.y))          - PAD) : 0
  const maxX = zones.length ? Math.min(100, Math.max(...zones.map(z => z.x + (z.w ?? 12))) + PAD) : 100
  const maxY = zones.length ? Math.min(100, Math.max(...zones.map(z => z.y + (z.h ?? 14))) + PAD) : 100
  const spanW = maxX - minX
  const spanH = maxY - minY
  // In demo mode the API returns no detections, so synthesize some that match each zone's risk.
  const panelDetections = useMemo(
    () => (demoMode ? buildDemoDetections(zones) : detections),
    [demoMode, zones, detections],
  )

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

  const getScore = useMemo(
    () => demoMode
      ? (z: Zone) => demoRisk(z.id)
      : (z: Zone) => realZoneScore(z.id, detections),
    [demoMode, detections],
  )
  const zonesSorted  = [...zones].sort((a, b) => getScore(b) - getScore(a))
  const flaggedCount = zones.filter((z) => getScore(z) >= 40).length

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
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(d.error ?? 'Upload failed. Please try again.')
      }
      const data = await res.json() as { zones: unknown[] }
      setToast({ message: `Floor plan uploaded · ${data.zones.length} zones extracted` })
      window.location.reload()
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.')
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
          <span className="eyebrow">Greenhouse A</span>
          <div style={{ flex: 1 }} />
          {/* Layer toggles */}
          {(['detections', 'treatments'] as const).map((key) => {
            const on = layers[key]
            return (
              <button
                key={key}
                onClick={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  height: 32, padding: '0 13px', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: 12.5, fontWeight: 600,
                  borderRadius: 'var(--r-pill)',
                  border: `1px solid ${on ? 'var(--primary)' : 'var(--border-strong)'}`,
                  background: on ? 'var(--primary-soft)' : 'var(--card)',
                  color: on ? 'var(--primary-700)' : 'var(--body)',
                  transition: 'background .14s, border-color .14s, color .14s',
                }}
              >
                <span style={{
                  width: 7, height: 7, borderRadius: 99,
                  background: on ? 'var(--primary)' : 'var(--border-strong)',
                }} />
                {key === 'detections' ? 'Detections' : 'Treatments'}
              </button>
            )
          })}
          {/* Zoom controls */}
          <div style={{ display: 'flex', gap: 4, marginLeft: 4 }}>
            <button
              className="tb-icon-btn"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
              title="Zoom out"
              style={{ width: 32, height: 32, fontSize: 17, fontWeight: 700 }}
            >−</button>
            <span className="mono" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 44, fontSize: 12.5, fontWeight: 700, color: 'var(--body)',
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

        {/* Scrollable map area — fixed-aspect viewport; inner scales with zoom */}
        <div
          ref={mapRef}
          style={{
            overflow: 'auto', background: 'var(--map-bg)',
            cursor: 'default', position: 'relative',
            width: '100%', aspectRatio: '16 / 7',
          }}
        >
          {/* Inner map that scales with zoom (height follows via aspect ratio) */}
          <div
            style={{
              position: 'relative',
              width: `${zoom * 100}%`,
              aspectRatio: '16 / 7',
              backgroundImage: 'linear-gradient(var(--map-grid) 1px, transparent 1px), linear-gradient(90deg, var(--map-grid) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Flex layer centres the zone canvas inside the map area */}
            <div style={{
              position: 'absolute', inset: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {/* Zone canvas — aspect ratio derived from content bounding box */}
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: `${spanW} / ${spanH}`,
                maxHeight: '100%',
              }}>
                {zones.map((z) => {
                  if (z.x == null) return null
                  const score  = getScore(z)
                  const isSel  = selectedZone?.id === z.id
                  const txt    = heatText(score)
                  const left = (z.x - minX) / spanW * 100
                  const top  = (z.y - minY) / spanH * 100
                  const w    = (z.w ?? 12) / spanW * 100
                  const h    = (z.h ?? 14) / spanH * 100
                  return (
                    <div
                      key={z.id}
                      onClick={() => setSelectedZone(isSel ? null : z)}
                      style={{
                        position: 'absolute',
                        left: left + '%', top: top + '%',
                        width: w + '%', height: h + '%',
                        background: heatFill(score),
                        border: `1px solid ${heatBorder(score)}`,
                        borderRadius: 8,
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: isSel ? `0 0 0 2px var(--ink), var(--sh-pop)` : 'var(--sh-card)',
                        transition: 'box-shadow .14s, transform .12s',
                        transform: isSel ? 'scale(1.04)' : undefined,
                        zIndex: isSel ? 3 : 1,
                      }}
                    >
                      <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: txt, lineHeight: 1 }}>
                          {z.label}
                        </div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: txt, opacity: 0.9, marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
                          {score}%
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Gradient scale legend — below the map */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap',
          padding: '14px 18px', borderTop: '1px solid var(--border)', background: 'var(--canvas)',
        }}>
          <span className="eyebrow" style={{ flexShrink: 0 }}>Risk level (%)</span>
          <div style={{ flex: 1, minWidth: 240, maxWidth: 520 }}>
            <div style={{ height: 12, borderRadius: 'var(--r-pill)', background: HEAT_GRADIENT, border: '1px solid var(--border)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11.5, fontWeight: 600 }}>
              <span style={{ color: 'var(--risk-low-ink)' }}>Low</span>
              <span style={{ color: 'var(--risk-med-ink)' }}>Moderate</span>
              <span style={{ color: 'var(--risk-high-ink)' }}>High</span>
            </div>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--mute)', fontWeight: 600, flexShrink: 0, marginLeft: 'auto' }}>
            {flaggedCount} of {zones.length} zones flagged
          </span>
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
              const score = getScore(z)
              const isSel = selectedZone?.id === z.id
              return (
                <div
                  key={z.id}
                  className="zone-list-row"
                  onClick={() => setSelectedZone(isSel ? null : z)}
                  style={{
                    background: isSel ? 'var(--primary-soft)' : 'var(--card)',
                    borderColor: isSel ? 'var(--primary)' : 'var(--border)',
                  }}
                >
                  <div className="zl-left">
                    <span className="zl-tag" style={{ background: heatFill(score), color: heatText(score), fontSize: z.label.length > 3 ? 9 : 11 }}>
                      {z.label.length > 4 ? (z.label.match(/\d+/)?.[0] ?? z.label.slice(0, 3)) : z.label}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{z.label}</div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--mute)' }}>{z.tag_code}</div>
                    </div>
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 99, background: heatFill(score) }} />
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{score}%</span>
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
            style={{ padding: '40px 24px' }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) uploadFloorPlan(f) }}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="dz-ic">
              {uploading
                ? <div style={{ width: 24, height: 24, border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: 99, animation: 'spin .8s linear infinite' }} />
                : <Icon name="upload" size={24} />}
            </div>
            <div className="display" style={{ fontSize: 15 }}>
              {uploading ? 'Extracting zones…' : 'Upload floor plan'}
            </div>
            <p style={{ fontSize: 12.5, color: uploadError ? 'var(--risk-high)' : 'var(--mute)', margin: 0 }}>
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
          detections={panelDetections}
          riskScore={getScore(selectedZone)}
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
