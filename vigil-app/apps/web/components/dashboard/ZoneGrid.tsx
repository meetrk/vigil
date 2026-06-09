'use client'

import { useState } from 'react'
import type { Zone, Detection } from '@vigil/types'
import { mapFill } from './RiskPill'

type Severity = 'low' | 'medium' | 'high'

function zoneRisk(zone: Zone, detections: Detection[]): Severity {
  const now = Date.now()
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000
  const recent = detections.filter(
    (d) => d.zone_id === zone.id && Date.now() - new Date(d.ts).getTime() < threeDaysMs
  )
  if (recent.some((d) => d.severity === 'high')) return 'high'
  if (recent.some((d) => d.severity === 'medium')) return 'medium'
  return 'low'
}

interface ZoneGridProps {
  zones: Zone[]
  detections: Detection[]
  height?: number
  selectedZoneId?: string | null
  onZoneClick?: (zone: Zone) => void
  showLink?: boolean
}

export function ZoneGrid({
  zones,
  detections,
  height = 380,
  selectedZoneId,
  onZoneClick,
  showLink,
}: ZoneGridProps) {
  const [tooltip, setTooltip] = useState<{
    zone: Zone
    severity: Severity
    cx: number
    top: number
    bottom: number
  } | null>(null)

  // Compute tight bounding box so the grid is centered regardless of zone data layout
  const PAD = 5
  const minX = zones.length ? Math.max(0, Math.min(...zones.map(z => z.x)) - PAD) : 0
  const minY = zones.length ? Math.max(0, Math.min(...zones.map(z => z.y)) - PAD) : 0
  const maxX = zones.length ? Math.min(100, Math.max(...zones.map(z => z.x + z.w)) + PAD) : 100
  const maxY = zones.length ? Math.min(100, Math.max(...zones.map(z => z.y + z.h)) + PAD) : 100
  const spanW = maxX - minX
  const spanH = maxY - minY

  return (
    <div className="map-wrap" style={{ height }}>
      <div className="map-grid-bg" />

      {/* Flex layer fills the card above the legend and centers the zone canvas */}
      <div style={{
        position: 'absolute',
        inset: '8px 8px 40px 8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {/* Zone canvas — aspect-ratio derived from actual content bounds */}
        <div style={{
          position: 'relative',
          width: '100%',
          aspectRatio: `${spanW} / ${spanH}`,
          maxHeight: '100%',
        }}>
          {zones.map((zone) => {
            const severity = zoneRisk(zone, detections)
            const fill = mapFill(severity)
            const borderColor =
              severity === 'low' ? 'rgba(159,232,112,0.55)' : 'var(--map-outline)'
            const isSelected = selectedZoneId === zone.id

            // Remap coords relative to the bounding box so zones fill the canvas
            const left = (zone.x - minX) / spanW * 100
            const top  = (zone.y - minY) / spanH * 100
            const w    = zone.w / spanW * 100
            const h    = zone.h / spanH * 100

            return (
              <div
                key={zone.id}
                className={'map-zone' + (isSelected ? ' sel' : '')}
                style={{
                  left: left + '%',
                  top: top + '%',
                  width: w + '%',
                  height: h + '%',
                  background: fill,
                  borderColor,
                }}
                onClick={() => onZoneClick?.(zone)}
                onMouseEnter={(e) => {
                  const el = e.currentTarget
                  setTooltip({
                    zone,
                    severity,
                    cx: el.offsetLeft + el.offsetWidth / 2,
                    top: el.offsetTop,
                    bottom: el.offsetTop + el.offsetHeight,
                  })
                }}
                onMouseLeave={() => setTooltip(null)}
              >
                <span className="zlabel">{zone.label}</span>
              </div>
            )
          })}

          {tooltip && (() => {
            const flip = tooltip.top < 96
            const zoneDetections = detections.filter((d) => d.zone_id === tooltip.zone.id)
            const topSpecies = zoneDetections.length > 0
              ? zoneDetections[zoneDetections.length - 1].species
              : '—'
            return (
              <div
                className="map-tooltip"
                style={{
                  left: tooltip.cx,
                  top: flip ? tooltip.bottom : tooltip.top,
                  transform: flip
                    ? 'translate(-50%, 10px)'
                    : 'translate(-50%, calc(-100% - 10px))',
                }}
              >
                <div className="t-zone">{tooltip.zone.label}</div>
                <div className="t-row">
                  <span>Top pest</span>
                  <span style={{ fontStyle: 'italic' }}>{topSpecies}</span>
                </div>
                <div className="t-row">
                  <span>Risk</span>
                  <span
                    style={{
                      fontWeight: 700,
                      color:
                        tooltip.severity === 'high'
                          ? 'var(--risk-high)'
                          : tooltip.severity === 'medium'
                          ? 'var(--risk-med)'
                          : 'var(--risk-low)',
                    }}
                  >
                    {tooltip.severity.toUpperCase()}
                  </span>
                </div>
              </div>
            )
          })()}
        </div>
      </div>

      <div className="map-legend">
        <span className="lg">
          <span className="sw" style={{ background: '#ff5c5c' }} />
          Critical
        </span>
        <span className="lg">
          <span className="sw" style={{ background: '#ffb23e' }} />
          Watch
        </span>
        <span className="lg">
          <span className="sw" style={{ background: '#1e3a20', border: '1px solid rgba(159,232,112,0.5)' }} />
          Clear
        </span>
      </div>

      {showLink && (
        <a href="/dashboard/floor-plan" className="map-link">
          View full floor plan
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </a>
      )}
    </div>
  )
}
