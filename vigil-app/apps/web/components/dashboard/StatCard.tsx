'use client'

import { Icon } from './Icons'

interface StatCardProps {
  label: string
  value: number | string
  total?: number
  deltaLabel?: string
  deltaDir?: 'up' | 'down' | 'flat'
  icon: string
  iconBg: string
  iconColor: string
}

export function StatCard({
  label,
  value,
  total,
  deltaLabel,
  deltaDir = 'flat',
  icon,
  iconBg,
  iconColor,
}: StatCardProps) {
  return (
    <div className="card stat-card">
      <div className="label">{label}</div>
      <div className="icon" style={{ background: iconBg, color: iconColor }}>
        <Icon name={icon} size={18} />
      </div>
      <div className="value">
        {value}
        {total != null && <small>/{total}</small>}
      </div>
      {deltaLabel && (
        <div className={`delta delta-${deltaDir}`}>
          {deltaDir === 'up' && <Icon name="arrowup" size={13} />}
          {deltaDir === 'down' && <Icon name="arrowdown" size={13} />}
          {deltaLabel}
        </div>
      )}
    </div>
  )
}
