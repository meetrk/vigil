'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

function StatusBar() {
  return (
    <div className="statusbar">
      <span className="time">9:41</span>
      <div className="indicators">
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
          <rect x="0" y="3" width="3" height="9" rx="1" opacity=".3" />
          <rect x="4.5" y="2" width="3" height="10" rx="1" opacity=".6" />
          <rect x="9" y="0" width="3" height="12" rx="1" />
          <rect x="13.5" y="1" width="3" height="11" rx="1" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 2.4C5.6 2.4 3.5 3.4 2 5L0 3C2 1.1 4.9 0 8 0s6 1.1 8 3l-2 2C12.5 3.4 10.4 2.4 8 2.4z" opacity=".3"/>
          <path d="M8 5.6c-1.5 0-2.8.6-3.8 1.5L2.2 5.1C3.7 3.8 5.7 3 8 3s4.3.8 5.8 2.1L11.8 7C10.8 6.2 9.5 5.6 8 5.6z" opacity=".6"/>
          <path d="M8 8.8c-.8 0-1.5.3-2 .8L8 12l2-2.4c-.5-.5-1.2-.8-2-.8z"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x=".5" y=".5" width="21" height="11" rx="3.5" stroke="currentColor" strokeOpacity=".35"/>
          <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor"/>
          <path d="M23 4v4a2 2 0 0 0 0-4z" fill="currentColor" fillOpacity=".4"/>
        </svg>
      </div>
    </div>
  )
}

export default function WorkerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(1200px 700px at 50% -10%, #1d4708 0%, transparent 60%), #0f2200',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 390,
          height: 844,
          maxHeight: 'calc(100vh - 40px)',
          background: 'var(--canvas-soft, #e8ebe6)',
          borderRadius: 46,
          boxShadow: '0 40px 90px -20px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <StatusBar />

        {/* Main content area */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          {children}
        </div>

        {/* Tab bar */}
        <div className="tabbar">
          <Link
            href="/worker"
            className={`tab${pathname === '/worker' ? ' active' : ''}`}
            style={{ textDecoration: 'none' }}
          >
            <span className="tabicon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a9 9 0 0 1 9 9c0 4.97-4.03 9-9 9a9 9 0 0 1 0-18z"/>
                <path d="M12 6v6l4 2"/>
              </svg>
            </span>
            Scout
          </Link>
          <Link
            href="/worker/tasks"
            className={`tab${pathname.startsWith('/worker/tasks') ? ' active' : ''}`}
            style={{ textDecoration: 'none' }}
          >
            <span className="tabicon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </span>
            Tasks
          </Link>
        </div>
      </div>
    </div>
  )
}
