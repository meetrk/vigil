'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ComingSoonButton } from '@/components/dashboard/ComingSoonButton'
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

function Topbar({ onOpenAI }: { onOpenAI: () => void }) {
  return (
    <header className="topbar">
      <div className="tb-search">
        <Icon name="search" size={18} />
        <input placeholder="Search rows, pests, tasks…" />
      </div>
      <div className="tb-right">
        <button
          className="tb-icon-btn ai-trigger"
          onClick={onOpenAI}
          title="Vigil AI assistant"
          aria-label="Open AI assistant"
        >
          <Icon name="sparkle" size={18} />
        </button>
        <ComingSoonButton className="tb-icon-btn" reason="Notifications — coming soon" style={{ opacity: 0.5 }}>
          <Icon name="bell" size={18} />
        </ComingSoonButton>
        <div className="tb-sep"></div>
        <div className="tb-user" title="Profile menu — coming soon" aria-disabled="true" style={{ cursor: 'not-allowed' }}>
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
