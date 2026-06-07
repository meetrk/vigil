'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Zone, Detection, ForecastSnapshot, TreatmentTask } from '@vigil/types'
import { ForecastCard } from '../../../components/dashboard/ForecastCard'
import { ZoneGrid } from '../../../components/dashboard/ZoneGrid'
import { TaskComposer } from '../../../components/dashboard/TaskComposer'
import { Toast } from '../../../components/dashboard/Toast'
import { Icon } from '../../../components/dashboard/Icons'

interface ForecastClientProps {
  zones: Zone[]
  detections: Detection[]
  forecasts: ForecastSnapshot[]
  tasks: TreatmentTask[]
}

export function ForecastClient({
  zones,
  detections,
  forecasts,
  tasks: _tasks,
}: ForecastClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [composerOpen, setComposerOpen] = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{
    zoneId?: string
    pest?: string
  }>({})
  const [toast, setToast] = useState<{ message: string } | null>(null)

  // Group forecasts by species
  const speciesMap = new Map<string, ForecastSnapshot[]>()
  for (const snap of forecasts) {
    const arr = speciesMap.get(snap.species) ?? []
    arr.push(snap)
    speciesMap.set(snap.species, arr)
  }

  const speciesList = Array.from(speciesMap.entries()).sort((a, b) => {
    const minA = Math.min(...a[1].map((s) => s.threshold_eta))
    const minB = Math.min(...b[1].map((s) => s.threshold_eta))
    return minA - minB
  })

  async function handleRecompute() {
    try {
      await fetch('/api/forecast/compute', { method: 'POST' })
      startTransition(() => {
        router.refresh()
      })
      setToast({ message: 'Forecast recomputed' })
    } catch {
      setToast({ message: 'Recompute failed — try again' })
    }
  }

  function openComposer(pest: string) {
    setComposerPrefill({ pest })
    setComposerOpen(true)
  }

  function handleTaskSuccess(workerName: string) {
    setToast({ message: `Task assigned to ${workerName}` })
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-title">Forecast</div>
          <div className="page-sub">
            Logistic-growth projection · days until each disease crosses its economic threshold
          </div>
        </div>
        <button
          className="btn btn-secondary"
          onClick={handleRecompute}
          disabled={isPending}
        >
          <Icon name="forecast" size={16} />
          {isPending ? 'Recomputing…' : 'Recompute Forecast'}
        </button>
      </div>

      {/* Forecast cards */}
      {speciesList.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="ic">
              <Icon name="forecast" size={30} />
            </div>
            <h3>No forecast data yet</h3>
            <p>
              Add detections first, then recompute the forecast to see risk
              projections here.
            </p>
            <button
              className="btn btn-primary"
              style={{ marginTop: 12 }}
              onClick={handleRecompute}
            >
              Compute now
            </button>
          </div>
        </div>
      ) : (
        <div className="fc-scroll" style={{ marginBottom: 24 }}>
          {speciesList.map(([species, snaps]) => (
            <ForecastCard
              key={species}
              species={species}
              snapshots={snaps}
              zones={zones}
              onAssign={openComposer}
            />
          ))}
        </div>
      )}

      {/* Spatial heatmap */}
      {zones.length > 0 && (
        <div className="card" style={{ padding: 18 }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div>
              <div className="sec-title">Spatial Risk Heatmap</div>
              <div className="sec-sub">
                Zone fills show current detection-based risk
              </div>
            </div>
          </div>
          <ZoneGrid
            zones={zones}
            detections={detections}
            height={400}
          />
        </div>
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
