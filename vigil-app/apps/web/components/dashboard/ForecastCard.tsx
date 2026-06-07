'use client'

import type { ForecastSnapshot, Zone } from '@vigil/types'
import { Icon } from './Icons'

const SPECIES_INFO: Record<string, { common: string; K: number; r: number }> = {
  'Botrytis cinerea': { common: 'Grey mould', K: 10, r: 0.15 },
  'Spider Mites': { common: 'Tetranychus', K: 15, r: 0.20 },
  Whitefly: { common: 'Trialeurodes', K: 12, r: 0.18 },
  Aphids: { common: 'Aphidoidea', K: 8, r: 0.22 },
}

interface ForecastCardProps {
  species: string
  snapshots: ForecastSnapshot[]
  zones: Zone[]
  onAssign: (species: string) => void
}

export function ForecastCard({
  species,
  snapshots,
  zones,
  onAssign,
}: ForecastCardProps) {
  const info = SPECIES_INFO[species] ?? { common: species, K: 10, r: 0.15 }
  const minEta = Math.min(...snapshots.map((s) => s.threshold_eta))
  const exceeded = minEta <= 0

  const urgency =
    minEta <= 7 ? 'high' : minEta <= 14 ? 'medium' : 'low'
  const borderColor =
    urgency === 'high'
      ? 'var(--risk-high)'
      : urgency === 'medium'
      ? 'var(--risk-med)'
      : 'var(--risk-low)'
  const daysColor =
    urgency === 'high'
      ? 'var(--risk-high)'
      : urgency === 'medium'
      ? 'var(--risk-med)'
      : 'var(--risk-low)'
  const statusLabel =
    urgency === 'high' ? 'CRITICAL' : urgency === 'medium' ? 'WATCH' : 'CLEAR'
  const pillClass =
    urgency === 'high'
      ? 'pill-high'
      : urgency === 'medium'
      ? 'pill-med'
      : 'pill-low'

  // Get zone labels for affected zones
  const affectedZones = snapshots
    .map((s) => zones.find((z) => z.id === s.zone_id)?.label ?? s.zone_id)
    .slice(0, 3)

  const extraZones = snapshots.length - affectedZones.length

  return (
    <div
      className="fc-card"
      style={{
        borderLeftColor: borderColor,
        background: exceeded ? 'var(--risk-high-bg)' : 'var(--canvas)',
      }}
    >
      <span className={`pill ${pillClass}`}>
        <span className="pdot" />
        {statusLabel}
      </span>

      <div className="fc-sp">{species}</div>
      <div className="fc-common">{info.common}</div>

      <div className="fc-days" style={{ color: daysColor }}>
        {exceeded ? (
          'NOW'
        ) : (
          <>
            {minEta}
            <small> days</small>
          </>
        )}
      </div>
      <div className="fc-u">
        {exceeded
          ? 'threshold exceeded — treat immediately'
          : 'until economic threshold'}
      </div>

      <div className="fc-meta">
        <div className="m">
          <span className="k">Affected zones</span>
          <span className="v">
            {affectedZones.join(', ')}
            {extraZones > 0 && ` +${extraZones} more`}
          </span>
        </div>
        <div className="m">
          <span className="k">Growth rate</span>
          <span className="v mono">{info.r.toFixed(2)}/day</span>
        </div>
        <div className="m">
          <span className="k">Threshold (K)</span>
          <span className="v mono">{info.K}</span>
        </div>
      </div>

      <button
        className="btn btn-primary btn-sm"
        style={{ justifyContent: 'center' }}
        onClick={() => onAssign(species)}
      >
        Assign treatment <Icon name="arrowright" size={15} />
      </button>
    </div>
  )
}
