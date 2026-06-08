'use client'

import { useState } from 'react'
import { Icon } from '@/components/dashboard/Icons'

const WORKERS = [
  { id: 'anna',  name: 'Anna K.',   initials: 'AK' },
  { id: 'boris', name: 'Boris M.',  initials: 'BM' },
  { id: 'lena',  name: 'Lena V.',   initials: 'LV' },
]

const DEMO_HISTORY = [
  { id: 'h1', date: 'Today 14:23',      zone: 14, treatment: 'Fungicide spray',   product: 'Mancozeb 80 WP',    worker: 'anna',  status: 'completed', note: 'Applied 3.0 mL/L across full row. Coverage good, no runoff.',         gps: 'Row 14 · Section C' },
  { id: 'h2', date: 'Today 11:00',      zone: 9,  treatment: 'Biocontrol release', product: 'NaturaPred',        worker: 'boris', status: 'completed', note: 'Released 2 sachets per 5 m. Predators active on inspection.',           gps: 'Row 9 · Section B' },
  { id: 'h3', date: 'Today 09:42',      zone: 42, treatment: 'Manual removal',     product: '—',                 worker: 'lena',  status: 'completed', note: 'Removed 14 infected leaves, bagged and disposed offsite.',              gps: 'Row 42 · Section G' },
  { id: 'h4', date: 'Yesterday 16:10',  zone: 42, treatment: 'Irrigation adjust',  product: '—',                 worker: 'anna',  status: 'followup',  note: 'Reduced drip cycle. Humidity still high — recheck tomorrow.',           gps: 'Row 42 · Section G' },
  { id: 'h5', date: 'Yesterday 13:30',  zone: 27, treatment: 'Soap spray',         product: 'Insecticidal soap',  worker: 'boris', status: 'completed', note: 'Aphid clusters on undersides treated. Good knockdown.',                 gps: 'Row 27 · Section F' },
  { id: 'h6', date: 'Yesterday 10:05',  zone: 5,  treatment: 'Mite release',       product: 'Phytoseiulus',      worker: 'lena',  status: 'completed', note: 'Predatory mites distributed evenly. Prey present.',                    gps: 'Row 5 · Section E' },
  { id: 'h7', date: '2 days ago',       zone: 31, treatment: 'Pruning',            product: '—',                 worker: 'anna',  status: 'failed',    note: 'Pruning halted — tool sterilisation issue. Rescheduled.',              gps: 'Row 31 · Section D' },
  { id: 'h8', date: '2 days ago',       zone: 18, treatment: 'Sticky traps',       product: 'Yellow traps',      worker: 'boris', status: 'completed', note: '12 traps installed at canopy height along the row.',                    gps: 'Row 18 · Section D' },
]

const STATUS_MAP: Record<string, [string, string, string]> = {
  completed: ['Completed',         'low',     'check'],
  followup:  ['Follow-up needed',  'med',     'bell'],
  failed:    ['Failed',            'high',    'close'],
}

export default function HistoryPage() {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filters, setFilters] = useState({ range: 'all', zone: 'all', worker: 'all', type: 'all' })

  const types   = [...new Set(DEMO_HISTORY.map((h) => h.treatment))]
  const zones   = [...new Set(DEMO_HISTORY.map((h) => h.zone))].sort((a, b) => a - b)

  const filtered = DEMO_HISTORY.filter((h) => {
    if (filters.zone   !== 'all' && String(h.zone)    !== filters.zone)   return false
    if (filters.worker !== 'all' && h.worker           !== filters.worker) return false
    if (filters.type   !== 'all' && h.treatment        !== filters.type)   return false
    return true
  })

  function workerById(id: string) {
    return WORKERS.find((w) => w.id === id) ?? { name: id, initials: '?' }
  }

  const hasFilters = filters.zone !== 'all' || filters.worker !== 'all' || filters.type !== 'all' || filters.range !== 'all'

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Action History</div>
          <div className="page-sub">Audit log of every treatment applied across the greenhouse.</div>
        </div>
        <button className="btn btn-tertiary">
          <Icon name="download" size={16} /> Export CSV
        </button>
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
          {zones.map((z) => <option key={z} value={z}>Row {z}</option>)}
        </select>
        <select className="filter-select" value={filters.worker} onChange={(e) => setFilters({ ...filters, worker: e.target.value })}>
          <option value="all">All workers</option>
          {WORKERS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <select className="filter-select" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="all">All treatments</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {hasFilters && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setFilters({ range: 'all', zone: 'all', worker: 'all', type: 'all' })}
          >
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
            <p>Try widening your filters to see more treatment history.</p>
          </div>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Date</th>
                <th>Zone</th>
                <th>Treatment</th>
                <th>Product</th>
                <th>Worker</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((h, i) => {
                const w = workerById(h.worker)
                const [lbl, band, _ic] = STATUS_MAP[h.status] ?? ['Unknown', 'neutral', 'check']
                const open = expanded === h.id
                return (
                  <>
                    <tr
                      key={h.id}
                      className={'clickable' + (i % 2 ? ' zebra' : '')}
                      onClick={() => setExpanded(open ? null : h.id)}
                    >
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--body)' }}>{h.date}</td>
                      <td style={{ fontWeight: 600 }}>Row {h.zone}</td>
                      <td>{h.treatment}</td>
                      <td style={{ color: 'var(--body)' }}>{h.product}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                          <span className="mini-avatar">{w.initials}</span>
                          {w.name}
                        </span>
                      </td>
                      <td>
                        <span className={`pill pill-${band}`}>
                          <span className="pdot" />
                          {lbl}
                        </span>
                      </td>
                    </tr>
                    {open && (
                      <tr key={h.id + '-detail'} className="hist-detail">
                        <td colSpan={6} style={{ padding: 0 }}>
                          <div className="hist-detail-inner">
                            <div className="hist-photo">
                              <Icon name="image" />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div className="panel-sec-label" style={{ margin: '0 0 6px' }}>Notes</div>
                              <div style={{ fontSize: 14, color: 'var(--body)', lineHeight: 1.5 }}>{h.note}</div>
                              <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
                                <div>
                                  <div className="eyebrow">Location</div>
                                  <div className="mono" style={{ fontSize: 13, marginTop: 3 }}>
                                    <Icon name="pin" size={13} /> {h.gps}
                                  </div>
                                </div>
                                <div>
                                  <div className="eyebrow">Applied by</div>
                                  <div style={{ fontSize: 13, marginTop: 3, fontWeight: 600 }}>{w.name}</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
