'use client'

type Risk = 'high' | 'medium' | 'low'

const RISK_CLASS: Record<Risk, string> = {
  high: 'pill pill-high',
  medium: 'pill pill-medium',
  low: 'pill pill-low',
}

const RISK_LABEL: Record<Risk, string> = {
  high: 'HIGH',
  medium: 'MED',
  low: 'LOW',
}

interface RiskPillProps {
  risk: Risk
  label?: string
}

export function RiskPill({ risk, label }: RiskPillProps) {
  return (
    <span className={RISK_CLASS[risk]}>
      <span className="pdot" />
      {label ?? RISK_LABEL[risk]}
    </span>
  )
}

export function computeZoneRisk(detectionCount: number, hasSevere: boolean): Risk {
  if (hasSevere || detectionCount >= 3) return 'high'
  if (detectionCount >= 1) return 'medium'
  return 'low'
}
