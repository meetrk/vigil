'use client'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Zone, Detection, TreatmentLog, TreatmentTask } from '@vigil/types'
import { Icon } from './Icons'
import { RiskPill } from './RiskPill'

type Severity = 'low' | 'medium' | 'high'

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  const days = Math.floor(hrs / 24)
  return `${days} day${days !== 1 ? 's' : ''} ago`
}

function computeRiskScore(detections: Detection[]): number {
  const now = Date.now()
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
  const recent = detections.filter(
    (d) => now - new Date(d.ts).getTime() < sevenDaysMs
  )
  const score = recent.reduce((acc, d) => {
    if (d.severity === 'high') return acc + 5
    if (d.severity === 'medium') return acc + 3
    return acc + 1
  }, 0)
  return Math.min(100, score * 10)
}

function getTopSeverity(detections: Detection[]): Severity {
  if (detections.some((d) => d.severity === 'high')) return 'high'
  if (detections.some((d) => d.severity === 'medium')) return 'medium'
  return 'low'
}

interface ZoneDetailPanelProps {
  zone: Zone
  detections: Detection[]
  logs: TreatmentLog[]
  tasks: TreatmentTask[]
  /** Explicit risk score (0–100). When provided, overrides the detection-derived score. */
  riskScore?: number
  onClose: () => void
  onAssignTask: () => void
}

export function ZoneDetailPanel({
  zone,
  detections,
  logs,
  tasks,
  riskScore: riskScoreProp,
  onClose,
  onAssignTask,
}: ZoneDetailPanelProps) {
  // Lock background scroll while the panel is open (the dashboard scroller is `.content`).
  useEffect(() => {
    const scroller = document.querySelector('.content') as HTMLElement | null
    const prevContent = scroller?.style.overflow
    const prevBody = document.body.style.overflow
    if (scroller) scroller.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      if (scroller) scroller.style.overflow = prevContent ?? ''
      document.body.style.overflow = prevBody
    }
  }, [])

  const zoneDetections = detections.filter((d) => d.zone_id === zone.id)
  const riskScore = riskScoreProp ?? computeRiskScore(zoneDetections)
  const topSeverity: Severity =
    riskScoreProp != null
      ? riskScoreProp >= 70 ? 'high' : riskScoreProp >= 40 ? 'medium' : 'low'
      : getTopSeverity(zoneDetections)
  const recentDetections = [...zoneDetections]
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
    .slice(0, 5)

  // Species breakdown
  const speciesCount: Record<string, number> = {}
  for (const d of zoneDetections) {
    speciesCount[d.species] = (speciesCount[d.species] ?? 0) + 1
  }
  const total = Object.values(speciesCount).reduce((a, b) => a + b, 0)
  const breakdown = Object.entries(speciesCount)
    .map(([sp, cnt]) => ({ species: sp, pct: Math.round((cnt / total) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3)

  // Treatment history from logs + tasks
  const zoneLogs = logs.filter((l) => l.zone_id === zone.id)
  const zoneTasks = tasks
    .filter((t) => t.zone_id === zone.id && t.status === 'completed')
    .slice(0, 3)

  const scoreColor =
    riskScore >= 70
      ? 'var(--risk-high)'
      : riskScore >= 40
      ? 'var(--risk-med)'
      : 'var(--risk-low)'

  // Generate scatter dots from detection history (last 30 days)
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000
  const now = Date.now()
  const scatterDetections = zoneDetections
    .filter((d) => now - new Date(d.ts).getTime() < thirtyDaysMs)
    .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())

  // Portal to <body> so the fixed panel escapes the transformed `.content-inner`
  // (the page-transition animation leaves a transform that would otherwise anchor it).
  if (typeof document === 'undefined') return null
  return createPortal(
    <>
      <div className="panel-scrim" onClick={onClose} />
      <div className="panel">
        <div className="panel-head">
          <button className="panel-close" onClick={onClose}>
            <Icon name="close" size={16} />
          </button>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: '-0.02em',
              }}
            >
              {zone.label}
            </div>
            <div
              style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 3 }}
              className="mono"
            >
              {zone.tag_code}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginTop: 12,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--mute)',
                    fontWeight: 600,
                    letterSpacing: '.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Risk score
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 28,
                    color: scoreColor,
                    lineHeight: 1.1,
                  }}
                >
                  {riskScore}
                  <span style={{ fontSize: 15, color: 'var(--mute)' }}>/100</span>
                </div>
              </div>
              <div
                style={{ paddingLeft: 14, borderLeft: '1px solid var(--border)' }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--mute)',
                    fontWeight: 600,
                    letterSpacing: '.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  Status
                </div>
                <div style={{ marginTop: 6 }}>
                  <RiskPill severity={topSeverity} dot />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="panel-body">
          <div className="panel-sec-label">Detections — last 30 days</div>
          <div className="scatter">
            {/* severity bands + right-side labels */}
            <div className="axis" style={{ bottom: '78%' }} />
            <div className="axis" style={{ bottom: '50%' }} />
            <div className="axis" style={{ bottom: '22%' }} />
            {([['High', 78, 'var(--risk-high)'], ['Med', 50, 'var(--risk-med)'], ['Low', 22, 'var(--risk-low)']] as [string, number, string][]).map(([lbl, yy, c]) => (
              <span key={lbl} style={{ position: 'absolute', right: 12, bottom: `calc(${yy}% - 7px)`, fontSize: 10, fontWeight: 700, color: c, letterSpacing: '.02em' }}>{lbl}</span>
            ))}
            {scatterDetections.map((d, i) => {
              const n = scatterDetections.length
              const x = 8 + (n > 1 ? i / (n - 1) : 0.5) * 78 // inset 8%–86% so dots stay inside the box
              const y = d.severity === 'high' ? 78 : d.severity === 'medium' ? 50 : 22
              const color =
                d.severity === 'high'
                  ? 'var(--risk-high)'
                  : d.severity === 'medium'
                  ? 'var(--risk-med)'
                  : 'var(--risk-low)'
              return (
                <div
                  key={d.id}
                  className="dot"
                  style={{ left: x + '%', bottom: y + '%', background: color }}
                />
              )
            })}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: 'var(--mute)',
              marginTop: 6,
            }}
          >
            <span>30 days ago</span>
            <span>Today</span>
          </div>

          {breakdown.length > 0 && (
            <>
              <div className="panel-sec-label">Species breakdown</div>
              {breakdown.map((b) => (
                <div className="bd-row" key={b.species}>
                  <span className="nm">{b.species}</span>
                  <span className="track">
                    <i style={{ width: b.pct + '%' }} />
                  </span>
                  <span className="pct">{b.pct}%</span>
                </div>
              ))}
            </>
          )}

          <div className="panel-sec-label">Recent detections</div>
          {recentDetections.length > 0 ? (
            recentDetections.map((d) => (
              <div className="th-item" key={d.id}>
                <span
                  className="th-check"
                  style={{
                    background:
                      d.severity === 'high'
                        ? 'var(--risk-high-bg)'
                        : d.severity === 'medium'
                        ? 'var(--risk-med-bg)'
                        : 'var(--risk-low-bg)',
                    color:
                      d.severity === 'high'
                        ? 'var(--risk-high)'
                        : d.severity === 'medium'
                        ? 'var(--risk-med)'
                        : 'var(--risk-low)',
                  }}
                >
                  <Icon name="pin" size={12} />
                </span>
                <span className="th-when">{timeAgo(d.ts)}</span>
                <span className="th-what" style={{ fontStyle: 'italic' }}>
                  {d.species}
                </span>
              </div>
            ))
          ) : (
            <div style={{ fontSize: 13.5, color: 'var(--mute)', padding: '4px 0' }}>
              No detections in this zone.
            </div>
          )}

          {zoneTasks.length > 0 && (
            <>
              <div className="panel-sec-label">Treatment history</div>
              {zoneTasks.map((t) => (
                <div className="th-item" key={t.id}>
                  <span className="th-check">
                    <Icon name="check" size={14} />
                  </span>
                  <span className="th-when">{timeAgo(t.created_at)}</span>
                  <span className="th-what">{t.product}</span>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="panel-foot">
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={onAssignTask}
          >
            Assign Treatment Task <Icon name="arrowright" size={16} />
          </button>
        </div>
      </div>
    </>,
    document.body,
  )
}
