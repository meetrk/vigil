import { describe, it, expect } from 'vitest'
import {
  RISK_WINDOW_DAYS,
  SEVERITY_WEIGHT,
  zoneRiskScore,
  scoreToStatus,
  heatFill,
  heatBorder,
  heatText,
  statusColorVar,
} from './risk'
import type { Detection } from './types'

function det(zone_id: string, severity: Detection['severity'], ageDays: number): Detection {
  return {
    id: `${zone_id}-${severity}-${ageDays}`,
    zone_id,
    confirmed_by: 'test',
    species: 'Spider Mites',
    confidence: 0.9,
    severity,
    photo_url: null,
    voice_note_url: null,
    ts: new Date(Date.now() - ageDays * 24 * 60 * 60 * 1000).toISOString(),
  }
}

describe('zoneRiskScore', () => {
  it('returns 0 for zone with no detections', () => {
    expect(zoneRiskScore('z1', [])).toBe(0)
  })

  it('returns 0 for detections outside the 30-day window', () => {
    const dets = [det('z1', 'high', 31), det('z1', 'high', 45)]
    expect(zoneRiskScore('z1', dets)).toBe(0)
  })

  it('filters to the target zone', () => {
    const dets = [det('z2', 'high', 1), det('z1', 'low', 1)]
    expect(zoneRiskScore('z1', dets)).toBe(10)
  })

  it('scores high detection as 5×10=50', () => {
    expect(zoneRiskScore('z1', [det('z1', 'high', 1)])).toBe(50)
  })

  it('scores medium detection as 3×10=30', () => {
    expect(zoneRiskScore('z1', [det('z1', 'medium', 1)])).toBe(30)
  })

  it('scores low detection as 1×10=10', () => {
    expect(zoneRiskScore('z1', [det('z1', 'low', 1)])).toBe(10)
  })

  it('accumulates scores and caps at 100', () => {
    const dets = Array.from({ length: 7 }, (_, i) => det('z1', 'high', i + 1))
    expect(zoneRiskScore('z1', dets)).toBe(100)
  })

  it('uses RISK_WINDOW_DAYS constant (30)', () => {
    expect(RISK_WINDOW_DAYS).toBe(30)
  })

  it('uses correct severity weights', () => {
    expect(SEVERITY_WEIGHT.high).toBe(5)
    expect(SEVERITY_WEIGHT.medium).toBe(3)
    expect(SEVERITY_WEIGHT.low).toBe(1)
  })
})

describe('scoreToStatus', () => {
  it('returns high for score >= 70', () => {
    expect(scoreToStatus(70)).toBe('high')
    expect(scoreToStatus(100)).toBe('high')
    expect(scoreToStatus(82)).toBe('high')
  })

  it('returns medium for score >= 40 and < 70', () => {
    expect(scoreToStatus(40)).toBe('medium')
    expect(scoreToStatus(69)).toBe('medium')
    expect(scoreToStatus(50)).toBe('medium')
  })

  it('returns low for score < 40', () => {
    expect(scoreToStatus(0)).toBe('low')
    expect(scoreToStatus(39)).toBe('low')
    expect(scoreToStatus(18)).toBe('low')
  })
})

describe('heat color helpers', () => {
  it('heatFill returns an rgba() string', () => {
    expect(heatFill(0)).toMatch(/^rgba\(\d+,\d+,\d+,[\d.]+\)$/)
    expect(heatFill(100)).toMatch(/^rgba\(\d+,\d+,\d+,[\d.]+\)$/)
  })

  it('heatFill at 0 (low) is rgba(30,58,32,0.85)', () => {
    expect(heatFill(0)).toBe('rgba(30,58,32,0.85)')
  })

  it('heatFill at 50 (medium) is rgba(255,178,62,0.72)', () => {
    expect(heatFill(50)).toBe('rgba(255,178,62,0.72)')
  })

  it('heatFill at 80 (high) is rgba(255,92,92,0.78)', () => {
    expect(heatFill(80)).toBe('rgba(255,92,92,0.78)')
  })

  it('heatFill has hard stops at thresholds 40 and 70', () => {
    expect(heatFill(39)).not.toBe(heatFill(40))
    expect(heatFill(69)).not.toBe(heatFill(70))
  })

  it('heatFill boundaries align with scoreToStatus', () => {
    expect(heatFill(39)).toBe(heatFill(0))   // both low
    expect(heatFill(40)).toBe(heatFill(50))  // both medium
    expect(heatFill(70)).toBe(heatFill(80))  // both high
  })

  it('heatBorder returns an rgb() string', () => {
    expect(heatBorder(50)).toMatch(/^rgb\(\d+,\d+,\d+\)$/)
  })

  it('heatText returns #ffffff for dark green background (score 0)', () => {
    expect(heatText(0)).toBe('#ffffff')
  })

  it('heatText returns var(--ink) for amber background (score 55)', () => {
    expect(heatText(55)).toBe('var(--ink)')
  })

  it('heatText returns #ffffff for red background (score 80)', () => {
    expect(heatText(80)).toBe('#ffffff')
  })
})

describe('statusColorVar', () => {
  it('returns var(--risk-high) for high', () => {
    expect(statusColorVar('high')).toBe('var(--risk-high)')
  })

  it('returns var(--risk-med) for medium', () => {
    expect(statusColorVar('medium')).toBe('var(--risk-med)')
  })

  it('returns var(--risk-low) for low', () => {
    expect(statusColorVar('low')).toBe('var(--risk-low)')
  })
})
