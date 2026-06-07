'use client'

import { Icon } from './icons'

interface SuccessToastProps {
  title: string
  subtitle: string
}

export function SuccessToast({ title, subtitle }: SuccessToastProps) {
  return (
    <div className="toast-wrap" style={{ paddingBottom: 22 }}>
      <div className="toast">
        <span className="check">
          <Icon name="check" size={20} stroke={2.6} />
        </span>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,.62)', marginTop: 1 }}>{subtitle}</div>
        </div>
      </div>
    </div>
  )
}
