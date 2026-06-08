'use client'

import { useRef, useState } from 'react'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'
import { ZoneGrid } from '../../../components/dashboard/ZoneGrid'
import { ZoneDetailPanel } from '../../../components/dashboard/ZoneDetailPanel'
import { TaskComposer } from '../../../components/dashboard/TaskComposer'
import { Toast } from '../../../components/dashboard/Toast'
import { Icon } from '../../../components/dashboard/Icons'

type Severity = 'low' | 'medium' | 'high'

function zoneRisk(zone: Zone, detections: Detection[]): Severity {
  const now = Date.now()
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000
  const recent = detections.filter(
    (d) => d.zone_id === zone.id && now - new Date(d.ts).getTime() < threeDaysMs
  )
  if (recent.some((d) => d.severity === 'high')) return 'high'
  if (recent.some((d) => d.severity === 'medium')) return 'medium'
  return 'low'
}

function riskColor(severity: Severity): string {
  if (severity === 'high') return 'var(--risk-high)'
  if (severity === 'medium') return 'var(--risk-med)'
  return 'var(--risk-low)'
}

interface FloorPlanClientProps {
  zones: Zone[]
  detections: Detection[]
  tasks: TreatmentTask[]
  logs: TreatmentLog[]
}

export function FloorPlanClient({
  zones,
  detections,
  tasks,
  logs,
}: FloorPlanClientProps) {
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{
    zoneId?: string
    pest?: string
  }>({})
  const [layers, setLayers] = useState({
    detections: true,
    treatments: true,
  })
  const [toast, setToast] = useState<{ message: string } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Sort zones by risk for the list
  const zonesSorted = [...zones].sort((a, b) => {
    const ra = zoneRisk(a, detections)
    const rb = zoneRisk(b, detections)
    const order: Record<Severity, number> = { high: 3, medium: 2, low: 1 }
    return order[rb] - order[ra]
  })

  const flaggedZones = zones.filter(
    (z) => zoneRisk(z, detections) !== 'low'
  ).length

  function openComposer(prefill: { zoneId?: string; pest?: string }) {
    setSelectedZone(null)
    setComposerPrefill(prefill)
    setComposerOpen(true)
  }

  function handleTaskSuccess(workerName: string) {
    setToast({ message: `Task assigned to ${workerName}` })
  }

  async function uploadFloorPlan(file: File) {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a JPG or PNG image.')
      return
    }
    setUploading(true)
    setUploadError(null)
    try {
      const form = new FormData()
      form.append('image', file)
      const res = await fetch('/api/floor-plan/upload', { method: 'POST', body: form })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json() as { floorPlanId: string; zones: unknown[] }
      setToast({ message: `Floor plan uploaded · ${data.zones.length} zones extracted` })
      // Reload page to show new zones
      window.location.reload()
    } catch {
      setUploadError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-title">Floor Plan</div>
          <div className="page-sub">
            Greenhouse A · {zones.length} rows mapped ·{' '}
            {flaggedZones} zones flagged
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => openComposer({})}>
          <Icon name="plus" size={16} /> Assign task
        </button>
      </div>

      <div className="row-70-30">
        {/* Map */}
        <div className="card" style={{ padding: 16 }}>
          <ZoneGrid
            zones={zones}
            detections={layers.detections ? detections : []}
            height={560}
            selectedZoneId={selectedZone?.id ?? null}
            onZoneClick={setSelectedZone}
          />
        </div>

        {/* Side controls */}
        <div
          className="card"
          style={{
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 0,
          }}
        >
          {/* Upload dropzone */}
          <div
            className={'dropzone' + (dragOver ? ' over' : '')}
            style={{ padding: '24px 20px', gap: 8 }}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              const file = e.dataTransfer.files?.[0]
              if (file) uploadFloorPlan(file)
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="dz-ic" style={{ width: 42, height: 42 }}>
              <Icon name="upload" size={20} />
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              {uploading ? 'Extracting zones…' : 'Upload floor plan image'}
            </div>
            <p style={{ fontSize: 12, color: 'var(--mute)' }}>
              {uploadError ?? 'JPG or PNG · overhead angle'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) uploadFloorPlan(file)
              }}
            />
          </div>

          {/* Layer toggles */}
          <div className="panel-sec-label" style={{ marginTop: 18 }}>
            Map layers
          </div>
          {(
            [
              ['detections', 'Show detections'],
              ['treatments', 'Show treatments'],
            ] as const
          ).map(([key, label]) => (
            <div
              key={key}
              className={'lyr' + (layers[key] ? ' on' : '')}
              onClick={() =>
                setLayers((l) => ({ ...l, [key]: !l[key] }))
              }
            >
              <span className="box">
                {layers[key] && (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </span>
              {label}
            </div>
          ))}

          {/* Zone list */}
          <div className="panel-sec-label" style={{ marginTop: 14 }}>
            All zones
          </div>
          <div className="zone-list" style={{ maxHeight: 300, flex: 1 }}>
            {zonesSorted.map((z) => {
              const severity = zoneRisk(z, detections)
              const color = riskColor(severity)
              const zoneDetections = detections.filter((d) => d.zone_id === z.id)
              const topSpecies = zoneDetections.length > 0
                ? [...zoneDetections]
                    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())[0]
                    .species
                : '—'
              return (
                <div
                  className="zone-list-row"
                  key={z.id}
                  onClick={() => setSelectedZone(z)}
                >
                  <div className="zl-left">
                    <span className="zl-tag" style={{ background: color }}>
                      {z.label.replace('Row ', '')}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                        {z.label}
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--mute)',
                          fontStyle: 'italic',
                        }}
                      >
                        {topSpecies}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color,
                      textTransform: 'uppercase',
                    }}
                  >
                    {severity}
                  </span>
                </div>
              )
            })}
          </div>

          <button
            className="btn btn-primary"
            style={{ marginTop: 14, justifyContent: 'center' }}
            onClick={() => openComposer({})}
          >
            <Icon name="plus" size={16} /> Assign task
          </button>
        </div>
      </div>

      {/* Zone detail panel */}
      {selectedZone && (
        <ZoneDetailPanel
          zone={selectedZone}
          detections={detections}
          logs={logs}
          tasks={tasks}
          onClose={() => setSelectedZone(null)}
          onAssignTask={() => {
            openComposer({ zoneId: selectedZone.id })
          }}
        />
      )}

      {/* Task Composer */}
      {composerOpen && (
        <TaskComposer
          zones={zones}
          prefillZoneId={composerPrefill.zoneId}
          prefillPest={composerPrefill.pest}
          onClose={() => setComposerOpen(false)}
          onSuccess={handleTaskSuccess}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}
    </>
  )
}
