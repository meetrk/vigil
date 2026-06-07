'use client'

export function IOSStatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div className="statusbar" style={{ color: dark ? '#fff' : 'var(--ink)' }}>
      <span className="time mono">9:41</span>
      <span className="indicators" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        {/* cellular */}
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="7" width="3" height="5" rx="1" />
          <rect x="5" y="4.5" width="3" height="7.5" rx="1" />
          <rect x="10" y="2" width="3" height="10" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        {/* wifi */}
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
          <path d="M8.5 2.2c2.7 0 5.2 1 7 2.8l-1.5 1.6A7.6 7.6 0 0 0 8.5 4.4 7.6 7.6 0 0 0 3 6.6L1.5 5A10 10 0 0 1 8.5 2.2Z" />
          <path d="M8.5 6.1c1.6 0 3.1.6 4.2 1.7l-1.6 1.6a4 4 0 0 0-5.2 0L4.3 7.8A6 6 0 0 1 8.5 6.1Z" />
          <circle cx="8.5" cy="10.4" r="1.4" />
        </svg>
        {/* battery */}
        <svg width="26" height="13" viewBox="0 0 26 13" fill="none">
          <rect x="0.5" y="0.5" width="22" height="12" rx="3.2" stroke="currentColor" opacity="0.4" />
          <rect x="2.2" y="2.2" width="16" height="8.6" rx="1.8" fill="currentColor" />
          <path d="M24 4.3v4.4c1-.4 1-3.9 0-4.4Z" fill="currentColor" opacity="0.5" />
        </svg>
      </span>
    </div>
  )
}
