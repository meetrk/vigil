'use client'

import { Icon } from './Icons'
import { InfoCircleOutlined } from '@ant-design/icons'

interface StatCardProps {
  label: string
  value: number | string
  total?: number
  deltaLabel?: string
  deltaDir?: 'up' | 'down' | 'flat'
  good?: boolean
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
  good,
  icon,
  iconBg,
  iconColor,
}: StatCardProps) {
  const deltaCls = `delta delta-${deltaDir}${good === false ? ' bad' : good === true ? ' good' : ''}`
  return (
    <div className="card stat-card">
      <div className="label">{label} <InfoCircleOutlined className="info-i" /></div>
      <div className="icon" style={{ background: iconBg, color: iconColor }}>
        <Icon name={icon} size={18} />
      </div>
      <div className="value">
        {value}
        {total != null && <small>/{total}</small>}
      </div>
      {deltaLabel && (
        <div className={deltaCls}>
          {deltaDir === 'up' && <Icon name="arrowup" size={13} />}
          {deltaDir === 'down' && <Icon name="arrowdown" size={13} />}
          {deltaLabel}
        </div>
      )}
    </div>
  )
}
