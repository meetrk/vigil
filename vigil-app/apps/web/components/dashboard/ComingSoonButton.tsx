'use client'

import type { CSSProperties, ReactNode } from 'react'

interface ComingSoonButtonProps {
  children: ReactNode
  /** Tooltip text explaining why the button is disabled. */
  reason?: string
  className?: string
  style?: CSSProperties
  /** Stretch to full width (for block-level buttons). */
  block?: boolean
}

/**
 * A disabled button for not-yet-implemented actions. The `title` lives on a wrapping
 * span because disabled buttons don't fire hover events, so a tooltip on the button
 * itself wouldn't show. `.btn:disabled` already supplies the muted style.
 */
export function ComingSoonButton({
  children,
  reason = 'Coming soon',
  className = 'btn btn-secondary',
  style,
  block,
}: ComingSoonButtonProps) {
  return (
    <span
      title={reason}
      style={{ display: block ? 'flex' : 'inline-flex', width: block ? '100%' : undefined, cursor: 'not-allowed' }}
    >
      <button
        className={className}
        style={{ ...(block ? { width: '100%', justifyContent: 'center' } : null), ...style }}
        disabled
        aria-disabled="true"
      >
        {children}
      </button>
    </span>
  )
}
