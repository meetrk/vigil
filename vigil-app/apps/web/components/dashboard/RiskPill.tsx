'use client'

import type { Severity } from '@/lib/types'

function severityToBand(severity: Severity): 'low' | 'med' | 'high' {
  if (severity === 'high') return 'high'
  if (severity === 'medium') return 'med'
  return 'low'
}

interface RiskPillProps {
  severity: Severity
  dot?: boolean
  children?: React.ReactNode
}

export function RiskPill({ severity, dot, children }: RiskPillProps) {
  const band = severityToBand(severity)
  const label = children ?? severity.toUpperCase()
  return (
    <span className={`pill pill-${band}`}>
      {dot && <span className="pdot" />}
      {label}
    </span>
  )
}

export function riskColor(severity: Severity): string {
  if (severity === 'high') return 'var(--risk-high)'
  if (severity === 'medium') return 'var(--risk-med)'
  return 'var(--risk-low)'
}

export function mapFill(severity: Severity): string {
  if (severity === 'high') return 'rgba(255,92,92,0.78)'
  if (severity === 'medium') return 'rgba(255,178,62,0.72)'
  return 'rgba(30,58,32,0.85)'
}
