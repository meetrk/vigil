'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: '◉' },
  { href: '/dashboard/floor-plan', label: 'Floor Plan', icon: '⊞' },
  { href: '/dashboard/forecast', label: 'Forecast', icon: '📈' },
  { href: '/dashboard/campaigns', label: 'Campaigns', icon: '✓' },
  { href: '/dashboard/history', label: 'History', icon: '🕐' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙' },
]

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <div className="sb-logo">
          <span style={{ fontSize: 20 }}>🌿</span>
        </div>
        <div>
          <div className="sb-brand-name">Vigil</div>
          <div className="sb-brand-sub">Pest Detection</div>
        </div>
      </div>

      <div className="sb-divider" />

      <nav className="sb-nav">
        <div className="sb-section-label">Navigation</div>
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
              <span style={{ fontSize: 16, width: 19, textAlign: 'center' }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="sb-foot">
        <div className="sb-online">
          <span className="dot" />
          <span>Greenhouse Demo Farm</span>
          <span className="badge-live" style={{ marginLeft: 'auto' }}>
            <span className="dot" />
            Live
          </span>
        </div>
      </div>
    </aside>
  )
}

function Topbar({ pathname }: { pathname: string }) {
  const segment = pathname.split('/')[2] ?? 'overview'
  const titles: Record<string, string> = {
    overview: 'Overview',
    'floor-plan': 'Floor Plan',
    forecast: 'Forecast',
    campaigns: 'Campaigns',
    history: 'Action History',
    settings: 'Settings',
  }
  const title = titles[segment] ?? 'Overview'

  return (
    <header className="topbar">
      <div className="tb-crumb">
        <span className="page">{title}</span>
        <span className="ctx">Greenhouse A · Summer 2025</span>
      </div>
      <div className="tb-right">
        <button className="tb-icon-btn" title="Notifications">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="tb-badge">3</span>
        </button>
        <div className="tb-user">
          <div className="tb-avatar">FL</div>
          <div>
            <div className="nm">Farm Leader</div>
            <div className="rl">Leader</div>
          </div>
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

  return (
    <div className="shell">
      <Sidebar pathname={pathname} />
      <div className="main">
        <Topbar pathname={pathname} />
        <div className="content">
          <div className="content-inner">{children}</div>
        </div>
      </div>

      {/* Small-screen guard */}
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
