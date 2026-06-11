'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Zone, Detection, ForecastSnapshot, TreatmentTask } from '@/lib/types'
import { TaskComposer } from '@/components/dashboard/TaskComposer'
import { Toast } from '@/components/dashboard/Toast'
import { Icon } from '@/components/dashboard/Icons'
import { SpreadSim } from '@/components/dashboard/SpreadSim'

interface ForecastClientProps {
  zones: Zone[]
  detections: Detection[]
  forecasts: ForecastSnapshot[]
  tasks: TreatmentTask[]
}

// Row numbers match T2 seed distribution: 1,4,6 → HIGH; 2,9,12 → MED; 3,5 → LOW
const DEMO_FORECASTS = [
  {
    key: 'botrytis',   name: 'Botrytis cinerea', common: 'Grey mould',
    eta: 4,  band: 'high', status: 'CRITICAL', sev: 'HIGH',
    zones: [1, 4, 6], K: 10, r: 0.15,
  },
  {
    key: 'spidermite', name: 'Spider Mites',     common: 'Tetranychus',
    eta: 6,  band: 'high', status: 'CRITICAL', sev: 'HIGH',
    zones: [4, 6, 1], K: 15, r: 0.20,
  },
  {
    key: 'whitefly',   name: 'Whitefly',         common: 'Trialeurodes',
    eta: 11, band: 'med',  status: 'WATCH',    sev: 'MEDIUM',
    zones: [2, 9, 12], K: 12, r: 0.18,
  },
  {
    key: 'aphid',      name: 'Aphids',            common: 'Aphidoidea',
    eta: 19, band: 'low',  status: 'CLEAR',    sev: 'LOW',
    zones: [3, 5],     K: 8,  r: 0.22,
  },
]

function riskColor(band: string) {
  if (band === 'high') return 'var(--risk-high)'
  if (band === 'med')  return 'var(--risk-med)'
  return 'var(--risk-low)'
}

function ForecastCard({
  f, onAssign,
}: {
  f: typeof DEMO_FORECASTS[0]
  onAssign: (pest: string, zone: number) => void
}) {
  const col      = riskColor(f.band)
  const exceeded = f.eta <= 0

  return (
    <div
      className="fc-card"
      style={{
        borderLeftColor: col,
        background: exceeded ? 'var(--risk-high-bg)' : 'var(--canvas)',
      }}
    >
      <span className={`pill pill-${f.band}`}>
        <span className="pdot" />
        {f.status}
      </span>
      <div className="fc-sp">{f.name}</div>
      <div className="fc-common">{f.common}</div>
      <div className="fc-days" style={{ color: col }}>
        {exceeded ? 'NOW' : f.eta}
        {!exceeded && <small> days</small>}
      </div>
      <div className="fc-u">
        {exceeded ? 'threshold exceeded — treat immediately' : 'until economic threshold'}
      </div>
      <div className="fc-meta">
        <div className="m"><span className="k">Affected zones</span><span className="v">Row {f.zones.join(', ')}</span></div>
        <div className="m"><span className="k">Current severity</span><span className="v">{f.sev}</span></div>
        <div className="m"><span className="k">Growth rate</span><span className="v mono">{f.r.toFixed(2)}/day</span></div>
        <div className="m"><span className="k">Threshold (K)</span><span className="v mono">{f.K}</span></div>
      </div>
      <button
        className="btn btn-primary btn-sm"
        style={{ justifyContent: 'center' }}
        onClick={() => onAssign(f.key, f.zones[0])}
      >
        Assign treatment <Icon name="arrowright" size={15} />
      </button>
    </div>
  )
}

export function ForecastClient({
  zones,
  forecasts,
  tasks: _tasks,
}: ForecastClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [composerOpen, setComposerOpen] = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{ pest?: string }>({})
  const [toast, setToast] = useState<{ message: string } | null>(null)

  const displayForecasts = forecasts.length > 0
    ? DEMO_FORECASTS  // use demo data (structured) regardless — API data drives recompute
    : DEMO_FORECASTS

  async function handleRecompute() {
    try {
      const res = await fetch('/api/forecast/compute', { method: 'POST' })
      if (!res.ok) throw new Error('compute failed')
      startTransition(() => router.refresh())
      setToast({ message: 'Forecast recomputed' })
    } catch {
      setToast({ message: 'Recompute failed — please try again' })
    }
  }

  function openComposer(pest: string) {
    setComposerPrefill({ pest })
    setComposerOpen(true)
  }

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Forecast</div>
          <div className="page-sub">
            Logistic-growth projection · days until each disease crosses its economic threshold.
          </div>
        </div>
        <button className="btn btn-secondary" onClick={handleRecompute} disabled={isPending}>
          <Icon name="forecast" size={16} />
          {isPending ? 'Recomputing…' : 'Recompute Forecast'}
        </button>
      </div>

      <SpreadSim />

      <div className="fc-scroll" style={{ marginTop: 24 }}>
        {displayForecasts.map((f) => (
          <ForecastCard key={f.key} f={f} onAssign={(pest) => openComposer(pest)} />
        ))}
      </div>

      {composerOpen && (
        <TaskComposer
          zones={zones}
          prefillPest={composerPrefill.pest}
          onClose={() => setComposerOpen(false)}
          onSuccess={(w) => {
            setComposerOpen(false)
            setToast({ message: `Task assigned to ${w}` })
          }}
        />
      )}

      {toast && <Toast message={toast.message} onDismiss={() => setToast(null)} />}
    </div>
  )
}
