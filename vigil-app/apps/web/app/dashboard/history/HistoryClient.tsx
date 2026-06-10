'use client'

import { useMemo, useState } from 'react'
import { Icon } from '@/components/dashboard/Icons'

export interface TreatmentLogRow {
  id: string
  ts: string
  applied_by: string
  photo_url: string | null
  product_name: string | null
  dose: string | null
  eppo_code: string | null
  bbch_stage: string | null
  task_id: string
  zone_id: string
  zone_label: string | null
  zone_tag_code: string | null
  task_pest: string | null
  task_product: string | null
  task_priority: string | null
  task_status: string | null
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'
}

function formatRelative(iso: string, now: number): string {
  const d = new Date(iso)
  const diff = now - d.getTime()
  const day = 24 * 60 * 60 * 1000
  const isToday = new Date(now).toDateString() === d.toDateString()
  const isYesterday = new Date(now - day).toDateString() === d.toDateString()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  if (isToday) return `Today ${hh}:${mm}`
  if (isYesterday) return `Yesterday ${hh}:${mm}`
  if (diff < 7 * day) return `${Math.floor(diff / day)} days ago`
  return d.toLocaleDateString()
}

const STATUS_MAP: Record<string, [string, string]> = {
  completed: ['Completed', 'low'],
  in_progress: ['In progress', 'med'],
  pending: ['Pending', 'neutral'],
}

export function HistoryClient({ logs }: { logs: TreatmentLogRow[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filters, setFilters] = useState({ range: 'all', zone: 'all', worker: 'all', type: 'all' })
  const now = Date.now()

  const workers = useMemo(() => {
    const map = new Map<string, string>()
    for (const l of logs) map.set(l.applied_by, l.applied_by)
    return [...map.entries()].map(([id, name]) => ({ id, name, initials: initials(name) }))
  }, [logs])

  const treatments = useMemo(
    () => [...new Set(logs.map((l) => l.task_product ?? l.product_name ?? 'Unknown'))],
    [logs],
  )

  const zoneOptions = useMemo(
    () =>
      [...new Set(logs.map((l) => l.zone_label).filter(Boolean) as string[])].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true }),
      ),
    [logs],
  )

  const filtered = logs.filter((l) => {
    if (filters.zone !== 'all' && l.zone_label !== filters.zone) return false
    if (filters.worker !== 'all' && l.applied_by !== filters.worker) return false
    const t = l.task_product ?? l.product_name
    if (filters.type !== 'all' && t !== filters.type) return false
    if (filters.range !== 'all') {
      const age = now - new Date(l.ts).getTime()
      const day = 24 * 60 * 60 * 1000
      if (filters.range === 'today' && age > day) return false
      if (filters.range === '7d' && age > 7 * day) return false
      if (filters.range === '30d' && age > 30 * day) return false
    }
    return true
  })

  const hasFilters = Object.entries(filters).some(([, v]) => v !== 'all')
  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id))

  const last7DayLogs = logs.filter((l) => now - new Date(l.ts).getTime() < 7 * 24 * 60 * 60 * 1000)
  const followUps = logs.filter((l) => l.task_status === 'in_progress').length
  const lastLog = logs[0]
  const lastMinsAgo = lastLog ? Math.max(0, Math.round((now - new Date(lastLog.ts).getTime()) / 60000)) : null

  function exportCsv() {
    if (filtered.length === 0) return
    const headers = ['Date', 'Zone', 'Treatment', 'Product', 'Worker', 'Status', 'EPPO', 'Dose', 'BBCH']
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
    const lines = filtered.map((l) =>
      [
        formatRelative(l.ts, now),
        l.zone_label ?? '—',
        l.task_pest ?? '—',
        l.task_product ?? l.product_name ?? '—',
        l.applied_by,
        STATUS_MAP[l.task_status ?? '']?.[0] ?? l.task_status ?? '—',
        l.eppo_code ?? '',
        l.dose ?? '',
        l.bbch_stage ?? '',
      ]
        .map(esc)
        .join(','),
    )
    const csv = [headers.map(esc).join(','), ...lines].join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `vigil-action-history-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Action History</div>
          <div className="page-sub">Audit log of every treatment applied across the greenhouse.</div>
        </div>
        <button
          className="btn btn-tertiary"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          title={filtered.length === 0 ? 'No records to export' : `Export ${filtered.length} record${filtered.length > 1 ? 's' : ''} as CSV`}
        >
          <Icon name="download" size={16} /> Export CSV
        </button>
      </div>

      <div className="stat-row" style={{ marginBottom: 16 }}>
        <div className="card stat-card">
          <div className="label">Total Treatments</div>
          <div className="icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary-700)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
              <path d="M9 3h6M10 3v6l-4.5 8A2.5 2.5 0 0 0 7.8 21h8.4a2.5 2.5 0 0 0 2.3-4L14 9V3"/><path d="M8 15h8"/>
            </svg>
          </div>
          <div className="value">{logs.length}</div>
          <div className="delta delta-flat">{last7DayLogs.length} this week</div>
        </div>
        <div className="card stat-card">
          <div className="label">Workers Active</div>
          <div className="icon" style={{ background: '#f0ecfb', color: '#8b5cf6' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
              <circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M17 5a3.5 3.5 0 0 1 0 7M22 21c0-3-1.5-5-4-5.7"/>
            </svg>
          </div>
          <div className="value">{workers.length}</div>
          <div className="delta delta-flat">{workers.length === 1 ? '1 contributor' : `${workers.length} contributors`}</div>
        </div>
        <div className="card stat-card">
          <div className="label">Open Tasks</div>
          <div className="icon" style={{ background: 'var(--risk-med-bg)', color: 'var(--risk-med)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
              <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
            </svg>
          </div>
          <div className="value">{followUps}</div>
          <div className="delta delta-flat">in progress</div>
        </div>
        <div className="card stat-card">
          <div className="label">Last Action</div>
          <div className="icon" style={{ background: 'var(--risk-low-bg)', color: 'var(--risk-low)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
              <path d="M20 6L9 17l-5-5"/>
            </svg>
          </div>
          <div className="value" style={{ fontSize: 16, lineHeight: 1.3, marginTop: 2 }}>
            {lastMinsAgo === null ? '—' : lastMinsAgo < 60 ? `${lastMinsAgo} min` : `${Math.floor(lastMinsAgo / 60)} h`}
          </div>
          <div className="delta delta-down good">
            {lastLog ? `${lastLog.task_product ?? lastLog.product_name ?? 'Treatment'} · ${lastLog.zone_label ?? '?'}` : 'No actions yet'}
          </div>
        </div>
      </div>

      <div className="filterbar" style={{ marginBottom: 16 }}>
        <select className="filter-select" value={filters.range} onChange={(e) => setFilters({ ...filters, range: e.target.value })}>
          <option value="all">All dates</option>
          <option value="today">Today</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>
        <select className="filter-select" value={filters.zone} onChange={(e) => setFilters({ ...filters, zone: e.target.value })}>
          <option value="all">All zones</option>
          {zoneOptions.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
        <select className="filter-select" value={filters.worker} onChange={(e) => setFilters({ ...filters, worker: e.target.value })}>
          <option value="all">All workers</option>
          {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <select className="filter-select" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="all">All treatments</option>
          {treatments.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ range: 'all', zone: 'all', worker: 'all', type: 'all' })}>
            Clear filters
          </button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--mute)' }}>
          {filtered.length} records
        </span>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="ic"><Icon name="search" /></div>
            <h3>No matching records</h3>
            <p>{logs.length === 0 ? 'Workers haven\'t logged any treatments yet — completed tasks will appear here.' : 'Try widening your filters to see more treatment history.'}</p>
          </div>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Date</th><th>Zone</th><th>Treatment</th>
                <th>Product</th><th>Worker</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.flatMap((l, i) => {
                const [lbl, band] = STATUS_MAP[l.task_status ?? ''] ?? ['Logged', 'low']
                const open = expanded === l.id
                const rows = [
                  <tr key={l.id} className={'clickable' + (i % 2 ? ' zebra' : '')} onClick={() => toggle(l.id)}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--body)' }}>{formatRelative(l.ts, now)}</td>
                    <td style={{ fontWeight: 600 }}>{l.zone_label ?? '—'}</td>
                    <td>{l.task_pest ?? '—'}</td>
                    <td style={{ color: 'var(--body)' }}>{l.task_product ?? l.product_name ?? '—'}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <span className="mini-avatar">{initials(l.applied_by)}</span>
                        {l.applied_by}
                      </span>
                    </td>
                    <td>
                      <span className={`pill pill-${band}`}>
                        <span className="pdot" />
                        {lbl}
                      </span>
                    </td>
                  </tr>,
                ]
                if (open) {
                  rows.push(
                    <tr key={`${l.id}-detail`} className="hist-detail">
                      <td colSpan={6} style={{ padding: 0 }}>
                        <div className="hist-detail-inner">
                          <div className="hist-photo">
                            {l.photo_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={l.photo_url} alt="Treatment photo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                            ) : (
                              <Icon name="image" />
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div className="panel-sec-label" style={{ margin: '0 0 6px' }}>Compliance metadata</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 14, fontSize: 13 }}>
                              <div><div className="eyebrow">EPPO</div><div className="mono" style={{ marginTop: 3 }}>{l.eppo_code ?? '—'}</div></div>
                              <div><div className="eyebrow">Dose</div><div className="mono" style={{ marginTop: 3 }}>{l.dose ?? '—'}</div></div>
                              <div><div className="eyebrow">BBCH stage</div><div className="mono" style={{ marginTop: 3 }}>{l.bbch_stage ?? '—'}</div></div>
                              <div><div className="eyebrow">Tag code</div><div className="mono" style={{ marginTop: 3 }}>{l.zone_tag_code ?? '—'}</div></div>
                            </div>
                            <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
                              <div>
                                <div className="eyebrow">Applied by</div>
                                <div style={{ fontSize: 13, marginTop: 3, fontWeight: 600 }}>{l.applied_by}</div>
                              </div>
                              <div>
                                <div className="eyebrow">Logged</div>
                                <div className="mono" style={{ fontSize: 13, marginTop: 3 }}>{new Date(l.ts).toLocaleString()}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                }
                return rows
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
