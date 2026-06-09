'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: 'overview' },
  { href: '/dashboard/floor-plan', label: 'Floor Plan', icon: 'floorplan' },
  { href: '/dashboard/forecast', label: 'Forecast', icon: 'forecast' },
  { href: '/dashboard/inputs', label: 'Inputs & Pesticides', icon: 'flask' },
  { href: '/dashboard/campaigns', label: 'Campaigns', icon: 'campaigns' },
  { href: '/dashboard/history', label: 'Action History', icon: 'history' },
]

const ICON_PATHS: Record<string, React.ReactNode> = {
  overview: <><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>,
  floorplan: <><path d="M3 3h18v18H3z"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18" opacity=".5"/></>,
  forecast: <><path d="M3 17l5-5 4 4 8-8"/><path d="M21 8v5h-5"/></>,
  flask: <><path d="M9 3h6M10 3v6l-4.5 8A2.5 2.5 0 0 0 7.8 21h8.4a2.5 2.5 0 0 0 2.3-4L14 9V3"/><path d="M8 15h8"/></>,
  campaigns: <><path d="M14 4l6 6"/><path d="M5 21l4-1 9.5-9.5a2.1 2.1 0 0 0-3-3L6 17l-1 4z"/><path d="M8 8l-3.5-1L3 4"/></>,
  history: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 6.8 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 4 13.9H3.9a2 2 0 0 1 0-4H4a1.6 1.6 0 0 0 1.5-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 11 4V3.9a2 2 0 0 1 4 0V4a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 20 11h.1a2 2 0 0 1 0 4H20a1.6 1.6 0 0 0-1.5 1z"/></>,
  eye: <><path d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12"/><circle cx="12" cy="12" r="3"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></>,
  sparkle: <><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></>,
  signout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></>,
  chevright: <><path d="M9 18l6-6-6-6"/></>,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
    >
      {ICON_PATHS[name]}
    </svg>
  )
}

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <div className="sb-logo">
          <Icon name="eye" size={21} />
        </div>
        <div>
          <div className="sb-brand-name">Vigil</div>
          <div className="sb-brand-sub">Hofgut Grünwald</div>
        </div>
      </div>

      <nav className="sb-nav">
        {NAV.map((item) => {
          const active =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sb-item${active ? ' active' : ''}`}
              style={{ textDecoration: 'none' }}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </Link>
          )
        })}

        <div className="sb-divider" />

        <Link
          href="/dashboard/settings"
          className={`sb-item${pathname.startsWith('/dashboard/settings') ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          <Icon name="settings" size={18} />
          Settings
        </Link>
      </nav>

      <div className="sb-foot">
        <div className="sb-signout" title="Sign-out — coming soon" aria-disabled="true" style={{ cursor: 'not-allowed', opacity: 0.6 }}>
          <Icon name="signout" size={16} />
          Sign out
        </div>
      </div>
    </aside>
  )
}

const DEMO_NOTIFS = [
  { id: 1, title: 'High severity detection', body: 'Row 12 — Botrytis cinerea (HIGH)', time: '2h ago', read: false },
  { id: 2, title: 'Critical zone alert',    body: 'Row 9 — Spider Mites spreading',   time: '3h ago', read: false },
  { id: 3, title: 'Task assigned',          body: 'Anna K. → Row 12 fungicide',        time: '4h ago', read: false },
  { id: 4, title: 'Forecast recomputed',    body: '2 zones cross threshold in <6 days', time: '6h ago', read: true },
]

const AI_INSIGHTS = [
  { icon: '🔴', title: 'Immediate action required', body: 'Row 12 Botrytis cinerea has exceeded treatment threshold. Apply fungicide within 24 h to prevent spread to adjacent rows.' },
  { icon: '🟡', title: 'Watch: Spider Mites spreading', body: 'Row 9 shows accelerating Spider Mite activity (0.20/day growth). Biocontrol release recommended within 6 days.' },
  { icon: '🟢', title: '8 zones clear', body: 'Rows 2, 5, 8, 10, 11 and adjacent zones show low pest pressure. Continue scheduled monitoring.' },
]

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  )
}

function Topbar() {
  const [notifOpen, setNotifOpen]   = useState(false)
  const [aiOpen, setAiOpen]         = useState(false)
  const [readIds, setReadIds]       = useState<Set<number>>(new Set([4]))
  const notifRef                    = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!notifOpen) return
    function onOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [notifOpen])

  const unread = DEMO_NOTIFS.filter((n) => !readIds.has(n.id)).length

  function openNotif() {
    setNotifOpen((v) => !v)
    setReadIds(new Set(DEMO_NOTIFS.map((n) => n.id)))
  }

  return (
    <header className="topbar">
      <div className="tb-search">
        <Icon name="search" size={18} />
        <input placeholder="Search rows, pests, tasks…" />
      </div>
      <div className="tb-right">
        {/* AI assistant */}
        <button className="tb-icon-btn" onClick={() => setAiOpen(true)} title="AI pest advisor">
          <Icon name="sparkle" size={18} />
        </button>

        {/* Notifications */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button className="tb-icon-btn" onClick={openNotif} title="Notifications" style={{ position: 'relative' }}>
            <Icon name="bell" size={18} />
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: 5, right: 5,
                width: 7, height: 7, borderRadius: 99,
                background: 'var(--risk-high)', pointerEvents: 'none',
              }} />
            )}
          </button>
          {notifOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 320,
              background: 'var(--canvas)', borderRadius: 'var(--r-lg)',
              border: '1px solid var(--border)', boxShadow: 'var(--sh-pop)', zIndex: 100,
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>Notifications</span>
                <span style={{ fontSize: 12, color: 'var(--mute)', fontWeight: 600 }}>{DEMO_NOTIFS.length} total</span>
              </div>
              {DEMO_NOTIFS.map((n) => (
                <div key={n.id} style={{
                  padding: '11px 16px', borderBottom: '1px solid var(--border)',
                  background: readIds.has(n.id) ? 'transparent' : 'var(--primary-pale)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{n.title}</span>
                    <span style={{ fontSize: 11, color: 'var(--mute)', fontWeight: 600, flexShrink: 0, marginLeft: 8 }}>{n.time}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--body)' }}>{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="tb-sep" />
        <div className="tb-user" title="Profile — coming soon" aria-disabled="true" style={{ cursor: 'not-allowed' }}>
          <div className="tb-avatar">LE</div>
          <div>
            <div className="nm">Leader</div>
            <div className="rl">Head agronomist</div>
          </div>
          <span className="chev"><Icon name="chevright" size={16} /></span>
        </div>
      </div>

      {/* AI slide-out panel */}
      {aiOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.25)', zIndex: 200 }}
            onClick={() => setAiOpen(false)}
          />
          <div style={{
            position: 'fixed', top: 0, right: 0, bottom: 0, width: 380,
            background: 'var(--canvas)', borderLeft: '1px solid var(--border)',
            boxShadow: 'var(--sh-pop)', zIndex: 201,
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon name="sparkle" size={20} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>Vigil AI</div>
                <div style={{ fontSize: 12, color: 'var(--mute)', fontWeight: 600 }}>Pest advisor · Greenhouse A</div>
              </div>
              <button className="tb-icon-btn" onClick={() => setAiOpen(false)}><CloseIcon /></button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--mute)', fontWeight: 600, marginBottom: 4 }}>Current farm insights</div>
              {AI_INSIGHTS.map((ins, i) => (
                <div key={i} style={{ background: 'var(--card)', borderRadius: 'var(--r-md)', padding: '14px 16px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{ins.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>{ins.title}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--body)', lineHeight: 1.55 }}>{ins.body}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '10px 14px', background: 'var(--card)', borderRadius: 'var(--r-pill)', border: '1px solid var(--border)', opacity: 0.55, cursor: 'not-allowed' }}>
                <input placeholder="Ask about your crops…" disabled
                  style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: 13.5, color: 'var(--body)', cursor: 'not-allowed' }} />
                <Icon name="chevright" size={16} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--mute)', textAlign: 'center', marginTop: 8, fontWeight: 600 }}>
                Full AI chat — Phase 6
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="shell">
      <Sidebar pathname={pathname} />
      <div className="main">
        <Topbar />
        <div className="content">
          {children}
        </div>
      </div>

      <div className="too-small">
        <span style={{ fontSize: 48 }}>🖥</span>
        <p style={{ fontWeight: 700, fontSize: 18 }}>
          Dashboard requires a larger screen
        </p>
        <p style={{ color: '#666', fontSize: 14 }}>
          Please open on a desktop or laptop browser.
        </p>
      </div>
    </div>
  )
}
