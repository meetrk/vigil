import type { Detection } from './types'

export type Severity = 'low' | 'medium' | 'high'

export const RISK_WINDOW_DAYS = 30

export const SEVERITY_WEIGHT: Record<Severity, number> = { low: 1, medium: 3, high: 5 }

export function zoneRiskScore(
  zoneId: string,
  detections: Detection[],
  now = Date.now(),
): number {
  const windowMs = RISK_WINDOW_DAYS * 24 * 60 * 60 * 1000
  const sum = detections
    .filter((d) => d.zone_id === zoneId && now - new Date(d.ts).getTime() < windowMs)
    .reduce((acc, d) => acc + SEVERITY_WEIGHT[d.severity], 0)
  return Math.min(100, sum * 10)
}

export function scoreToStatus(score: number): Severity {
  if (score >= 70) return 'high'
  if (score >= 40) return 'medium'
  return 'low'
}

// Discrete status palette — soft red / amber / deep green, matching the overview card.
// One color per band so floor plan, overview, and legend are always identical.
export const STATUS_RGB: Record<Severity, [number, number, number]> = {
  high:   [255,  92,  92],
  medium: [255, 178,  62],
  low:    [ 30,  58,  32],
}
const STATUS_ALPHA: Record<Severity, number> = { high: 0.78, medium: 0.72, low: 0.85 }

export function heatFill(score: number): string {
  const s = scoreToStatus(score)
  const [r, g, b] = STATUS_RGB[s]
  return `rgba(${r},${g},${b},${STATUS_ALPHA[s]})`
}

export function heatBorder(score: number): string {
  const [r, g, b] = STATUS_RGB[scoreToStatus(score)]
  return `rgb(${Math.round(r * 0.8)},${Math.round(g * 0.8)},${Math.round(b * 0.8)})`
}

export function heatText(score: number): string {
  const [r, g, b] = STATUS_RGB[scoreToStatus(score)]
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? 'var(--ink)' : '#ffffff'
}

// Legend bar with hard stops at thresholds (40/70) — matches cells exactly.
export const HEAT_GRADIENT = `linear-gradient(90deg, ${[
  `${heatFill(0)} 0%`, `${heatFill(0)} 40%`,
  `${heatFill(50)} 40%`, `${heatFill(50)} 70%`,
  `${heatFill(80)} 70%`, `${heatFill(80)} 100%`,
].join(', ')})`

export function statusColorVar(status: Severity): string {
  if (status === 'high') return 'var(--risk-high)'
  if (status === 'medium') return 'var(--risk-med)'
  return 'var(--risk-low)'
}
