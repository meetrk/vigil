'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { AIChatPanel } from '@/components/dashboard/AIChatPanel'
import { Icon } from '@/components/dashboard/Icons'

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: 'overview' },
  { href: '/dashboard/floor-plan', label: 'Floor Plan', icon: 'floorplan' },
  { href: '/dashboard/forecast', label: 'Forecast', icon: 'forecast' },
  { href: '/dashboard/inputs', label: 'Inputs & Pesticides', icon: 'flask' },
  { href: '/dashboard/campaigns', label: 'Campaigns', icon: 'campaigns' },
  { href: '/dashboard/history', label: 'Action History', icon: 'history' },
]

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

function Topbar({ onOpenAI }: { onOpenAI: () => void }) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [readIds, setReadIds]     = useState<Set<number>>(new Set([4]))
  const notifRef                  = useRef<HTMLDivElement>(null)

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
        <button
          className="tb-icon-btn ai-trigger"
          onClick={onOpenAI}
          title="Vigil AI assistant"
          aria-label="Open AI assistant"
        >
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
    </header>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [aiOpen, setAiOpen] = useState(false)

  return (
    <div className="shell">
      <Sidebar pathname={pathname} />
      <div className="main">
        <Topbar onOpenAI={() => setAiOpen(true)} />
        <div className="content">
          {children}
        </div>
      </div>
      <AIChatPanel open={aiOpen} onClose={() => setAiOpen(false)} />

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
