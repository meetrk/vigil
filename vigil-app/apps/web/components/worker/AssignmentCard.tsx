'use client'

import { Icon } from './icons'
import { RiskPill } from './RiskPill'
import type { Zone, Detection } from '@vigil/types'

export interface Assignment {
  zone: Zone
  risk: 'high' | 'medium' | 'low'
  detectionCount: number
  topSpecies: string | null
}

interface AssignmentCardProps {
  assignment: Assignment
  onStart: (assignment: Assignment) => void
}

export function AssignmentCard({ assignment, onStart }: AssignmentCardProps) {
  const { zone, risk, detectionCount } = assignment
  return (
    <button
      className="card"
      onClick={() => onStart(assignment)}
      style={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        cursor: 'pointer',
        border: 'none',
        padding: 20,
      }}
    >
      <div className="between" style={{ alignItems: 'flex-start' }}>
        <div>
          <RiskPill risk={risk} />
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 22,
              marginTop: 12,
              letterSpacing: '-.01em',
            }}
          >
            {zone.label}
          </div>
          <div style={{ fontSize: 14, color: 'var(--body)', marginTop: 2 }}>
            {zone.tag_code}
          </div>
        </div>
        <span
          className="iconbtn"
          style={{ background: 'var(--primary)', color: 'var(--on-primary)', boxShadow: 'none' }}
        >
          <Icon name="arrowRight" size={18} stroke={2.2} />
        </span>
      </div>
      <div className="row" style={{ gap: 18, marginTop: 16 }}>
        <div className="meta">
          <Icon name="bug" size={15} />
          {detectionCount} detection{detectionCount !== 1 ? 's' : ''} this week
        </div>
        {assignment.topSpecies && (
          <div className="meta">
            <Icon name="leaf" size={15} />
            {assignment.topSpecies}
          </div>
        )}
      </div>
    </button>
  )
}

// Compute assignments from zones + detections
export function buildAssignments(zones: Zone[], allDetections: Detection[]): Assignment[] {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  return zones
    .map((zone) => {
      const recent = allDetections.filter(
        (d) => d.zone_id === zone.id && new Date(d.ts) >= weekAgo,
      )
      const hasSevere = recent.some((d) => d.severity === 'high')
      const count = recent.length

      let risk: 'high' | 'medium' | 'low'
      if (hasSevere || count >= 3) risk = 'high'
      else if (count >= 1) risk = 'medium'
      else risk = 'low'

      // Most frequent species
      const speciesCount: Record<string, number> = {}
      for (const d of recent) {
        speciesCount[d.species] = (speciesCount[d.species] ?? 0) + 1
      }
      const topSpecies =
        Object.entries(speciesCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

      return { zone, risk, detectionCount: count, topSpecies }
    })
    .sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 }
      return order[a.risk] - order[b.risk]
    })
}
