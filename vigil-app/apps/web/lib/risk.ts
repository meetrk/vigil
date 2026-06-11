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

// Continuous risk heat ramp: green → lime → yellow → amber → red.
// Mirrors --risk-low (#16a34a) through --risk-high (#ef4444).
export const HEAT_STOPS: [number, [number, number, number]][] = [
  [0.00, [ 22, 163,  74]],
  [0.40, [132, 204,  22]],
  [0.56, [234, 179,   8]],
  [0.70, [245, 158,  11]],
  [0.85, [239,  68,  68]],
]

export function heatRgb(score: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, score / 100))
  for (let i = 1; i < HEAT_STOPS.length; i++) {
    const [a, ca] = HEAT_STOPS[i - 1]
    const [b, cb] = HEAT_STOPS[i]
    if (t <= b) {
      const k = (t - a) / (b - a || 1)
      return [0, 1, 2].map((j) => Math.round(ca[j] + (cb[j] - ca[j]) * k)) as [number, number, number]
    }
  }
  return [239, 68, 68]
}

export function heatFill(score: number): string {
  const [r, g, b] = heatRgb(score)
  return `rgb(${r},${g},${b})`
}

export function heatBorder(score: number): string {
  const [r, g, b] = heatRgb(score)
  return `rgb(${Math.round(r * 0.8)},${Math.round(g * 0.8)},${Math.round(b * 0.8)})`
}

export function heatText(score: number): string {
  const [r, g, b] = heatRgb(score)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? 'var(--ink)' : '#ffffff'
}

// CSS gradient string built from the same stops — keeps legend bar in sync with cells.
export const HEAT_GRADIENT = `linear-gradient(90deg, ${HEAT_STOPS.map(
  ([p, c]) => `rgb(${c[0]},${c[1]},${c[2]}) ${Math.round(p * 100)}%`,
).join(', ')})`

export function statusColorVar(status: Severity): string {
  if (status === 'high') return 'var(--risk-high)'
  if (status === 'medium') return 'var(--risk-med)'
  return 'var(--risk-low)'
}
