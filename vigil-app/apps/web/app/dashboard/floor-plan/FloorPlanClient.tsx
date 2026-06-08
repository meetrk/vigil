'use client'

import { useRef, useState } from 'react'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'
import { ZoneDetailPanel } from '@/components/dashboard/ZoneDetailPanel'
import { TaskComposer } from '@/components/dashboard/TaskComposer'
import { Toast } from '@/components/dashboard/Toast'
import { Icon } from '@/components/dashboard/Icons'

// Demo 7×6 zone grid shown when no floor plan has been uploaded yet
function buildDemoZones(): Zone[] {
  const COLS = 7, ROWS = 6
  const zones: Zone[] = []
  const RISK: Record<number, number> = { 42: 87, 14: 78, 9: 61, 27: 54, 31: 47, 5: 41, 22: 34, 18: 28 }
  for (let i = 0; i < COLS * ROWS; i++) {
    const num = i + 1
    const col = i % COLS, row = Math.floor(i / COLS)
    const padX = 5, padY = 8, gapX = 1.6, gapY = 2.4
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
  return DEMO_RISK[zoneId] ?? (5 + ((parseInt(zoneId.replace('z', '')) * 37) % 19))
}

function riskBand(score: number): 'high' | 'med' | 'low' {
  return score >= 70 ? 'high' : score >= 40 ? 'med' : 'low'
}

function riskColor(band: 'high' | 'med' | 'low'): string {
  return band === 'high' ? 'rgba(239,68,68,0.18)'
       : band === 'med'  ? 'rgba(245,158,11,0.18)'
                         : 'rgba(22,163,74,0.15)'
}

function riskLabel(band: 'high' | 'med' | 'low'): string {
  return band === 'high' ? '#ef4444' : band === 'med' ? '#f59e0b' : '#22c55e'
}

interface FloorPlanClientProps {
  zones: Zone[]
  detections: Detection[]
  tasks: TreatmentTask[]
  logs: TreatmentLog[]
}

export function FloorPlanClient({ zones: dbZones, detections, tasks, logs }: FloorPlanClientProps) {
  const demoMode  = dbZones.length === 0
  const zones     = demoMode ? buildDemoZones() : dbZones

  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{ zoneId?: string; pest?: string }>({})
  const [layers, setLayers]   = useState({ detections: true, treatments: true })
  const [toast, setToast]     = useState<{ message: string } | null>(null)
  const [dragOver, setDragOver]   = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Sort zones by risk (highest first)
  const zonesSorted = [...zones].sort((a, b) => demoRisk(b.id) - demoRisk(a.id))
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

      <div className="row-70-30">
        {/* Heatmap */}
        <div className="card" style={{ padding: 16 }}>
          <div
            className="map-wrap"
            style={{ aspectRatio: '16/9', position: 'relative', background: 'var(--map-bg)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}
          >
            <div className="map-grid-bg" />
            {zones.map((z) => {
              if (!z.x) return null
              const score = demoRisk(z.id)
              const band  = riskBand(score)
              const fill  = riskColor(band)
              const isSelected = selectedZone?.id === z.id
              return (
                <div
                  key={z.id}
                  className={'map-zone' + (isSelected ? ' sel' : '')}
                  style={{
                    left: z.x + '%', top: z.y + '%',
                    width: (z.w ?? 12) + '%', height: (z.h ?? 14) + '%',
                    background: fill,
                    border: `1.5px solid ${riskLabel(band)}`,
                  }}
                  onClick={() => setSelectedZone(z)}
                >
                  <span className="zlabel">{z.label.replace('Row ', '')}</span>
                </div>
              )
            })}
            <div className="map-legend">
              {[['var(--map-red)', 'High risk'], ['var(--map-amber)', 'Medium'], ['var(--map-clear)', 'Low']].map(([c, l]) => (
                <span className="lg" key={l}><span className="sw" style={{ background: c }} />{l}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Side panel */}
        <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column' }}>
          {/* Upload dropzone */}
          <div
            className={'dropzone' + (dragOver ? ' over' : '')}
            style={{ padding: '20px 16px', gap: 6 }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) uploadFloorPlan(f) }}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="dz-ic" style={{ width: 40, height: 40 }}>
              {uploading
                ? <div style={{ width: 22, height: 22, border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: 99, animation: 'spin .8s linear infinite' }} />
                : <Icon name="upload" size={20} />}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13.5 }}>
              {uploading ? 'Extracting zones…' : 'Upload floor plan'}
            </div>
            <p style={{ fontSize: 12, color: uploadError ? 'var(--risk-high)' : 'var(--mute)' }}>
              {uploadError ?? 'JPG or PNG · overhead angle'}
            </p>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFloorPlan(f) }} />
          </div>

          {/* Layer toggles */}
          <div className="panel-sec-label" style={{ marginTop: 16 }}>Map layers</div>
          {(['detections', 'treatments'] as const).map((key) => (
            <div key={key} className={'lyr' + (layers[key] ? ' on' : '')} onClick={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}>
              <span className="box">
                {layers[key] && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>}
              </span>
              {key === 'detections' ? 'Show detections' : 'Show treatments'}
            </div>
          ))}

          {/* Zone list */}
          <div className="panel-sec-label" style={{ marginTop: 14 }}>All zones</div>
          <div className="zone-list" style={{ maxHeight: 300, flex: 1 }}>
            {zonesSorted.map((z) => {
              const score = demoRisk(z.id)
              const band  = riskBand(score)
              const col   = riskLabel(band)
              return (
                <div key={z.id} className="zone-list-row" onClick={() => setSelectedZone(z)}>
                  <div className="zl-left">
                    <span className="zl-tag" style={{ background: col, fontSize: 10 }}>
                      {z.label.replace('Row ', '')}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{z.label}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--mute)', fontFamily: 'monospace' }}>{z.tag_code}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: col, textTransform: 'uppercase' as const }}>
                    {band}
                  </span>
                </div>
              )
            })}
          </div>

          <button className="btn btn-primary" style={{ marginTop: 14, justifyContent: 'center' }} onClick={() => openComposer({})}>
            <Icon name="plus" size={16} /> Assign task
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
