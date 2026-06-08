'use client'

import { useState, useEffect } from 'react'
import type { Detection } from '@vigil/types'
import { RiskPill } from './RiskPill'

type Severity = 'low' | 'medium' | 'high'

function timeAgo(ts: string, now: number): string {
  const diff = now - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  return `${Math.floor(hrs / 24)} days ago`
}

function initials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

interface DetectionFeedItemProps {
  detection: Detection
  zoneLabel?: string
  fresh?: boolean
  onClick?: () => void
}

export function DetectionFeedItem({ detection, zoneLabel, fresh, onClick }: DetectionFeedItemProps) {
  const [now, setNow] = useState<number>(0)

  useEffect(() => {
    setNow(Date.now())
    const iv = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(iv)
  }, [])

  return (
    <div className={'feed-item' + (fresh ? ' fresh' : '')} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="feed-top">
        <RiskPill severity={detection.severity as Severity} dot />
        <span className="feed-species">{detection.species}</span>
      </div>
      <div className="feed-meta">
        {zoneLabel && <span>{zoneLabel}</span>}
        {zoneLabel && <span className="sep" />}
        <span suppressHydrationWarning>{now > 0 ? timeAgo(detection.ts, now) : '—'}</span>
      </div>
      <div className="feed-worker">
        <span className="mini-avatar">{initials(detection.confirmed_by)}</span>
        <span style={{ fontWeight: 600 }}>{detection.confirmed_by}</span>
      </div>
    </div>
  )
}
