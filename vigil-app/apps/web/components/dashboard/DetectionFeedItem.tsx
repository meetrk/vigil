'use client'

import type { Detection } from '@vigil/types'
import { RiskPill } from './RiskPill'

type Severity = 'low' | 'medium' | 'high'

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  return `${Math.floor(hrs / 24)} days ago`
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface DetectionFeedItemProps {
  detection: Detection
  zoneLabel?: string
  fresh?: boolean
  onClick?: () => void
}

export function DetectionFeedItem({
  detection,
  zoneLabel,
  fresh,
  onClick,
}: DetectionFeedItemProps) {
  return (
    <div
      className={'feed-item' + (fresh ? ' fresh' : '')}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="feed-top">
        <RiskPill severity={detection.severity as Severity} dot />
        <span className="feed-species">{detection.species}</span>
      </div>
      <div className="feed-meta">
        {zoneLabel && <span>{zoneLabel}</span>}
        {zoneLabel && <span className="sep" />}
        <span>{timeAgo(detection.ts)}</span>
      </div>
      <div className="feed-worker">
        <span className="mini-avatar">{initials(detection.confirmed_by)}</span>
        <span style={{ fontWeight: 600 }}>{detection.confirmed_by}</span>
      </div>
    </div>
  )
}
