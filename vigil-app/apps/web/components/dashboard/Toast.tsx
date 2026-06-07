'use client'

import { useEffect } from 'react'
import { Icon } from './Icons'

interface ToastProps {
  message: string
  sub?: string
  onDismiss: () => void
}

export function Toast({ message, sub, onDismiss }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000)
    return () => clearTimeout(t)
  }, [onDismiss])

  return (
    <div className="toast-stack">
      <div className="toast">
        <span className="tk">
          <Icon name="check" size={17} />
        </span>
        <div>
          <div className="tt">{message}</div>
          {sub && <div className="ts">{sub}</div>}
        </div>
      </div>
    </div>
  )
}
