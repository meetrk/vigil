'use client'

import { useState, useEffect } from 'react'
import type { Zone, TreatmentTask } from '@vigil/types'
import { TaskComposer } from '@/components/dashboard/TaskComposer'
import { Icon } from '@/components/dashboard/Icons'
import { Toast } from '@/components/dashboard/Toast'

interface CampaignsClientProps {
  zones: Zone[]
  tasks: TreatmentTask[]
}

const DEMO_CAMPAIGNS = [
  {
    id: 'c1', name: 'Whitefly Control', zones: 'Row 9, 14', status: 'active', progress: 48, started: '3 days ago',
    product: 'NaturaPred biocontrol', rate: '2.5 mL/L', efficacy: 48 as number | null,
    bars: [['Day 0', 87], ['Day 3', 61], ['Day 7', 43]] as [string, number][],
    verdict: 'Reducing. Continue treatment.',
    note: 'Applied at 2.5 mL/L. Some resistance observed in Row 14.',
  },
  {
    id: 'c2', name: 'Fungicide Round 2', zones: 'Row 42', status: 'active', progress: 83, started: '7 days ago',
    product: 'Mancozeb 80 WP', rate: '3.0 mL/L', efficacy: 71 as number | null,
    bars: [['Day 0', 91], ['Day 4', 58], ['Day 7', 26]] as [string, number][],
    verdict: 'Strong response. One more pass advised.',
    note: 'Botrytis pressure dropping fast after second application.',
  },
  {
    id: 'c3', name: 'Biocontrol Phase 1', zones: 'All rows', status: 'scheduled', progress: 0, started: 'Tomorrow',
    product: 'Predatory mites', rate: '—', efficacy: null as number | null,
    bars: [] as [string, number][],
    verdict: 'Awaiting release window.',
    note: 'Scheduled greenhouse-wide preventive release.',
  },
  {
    id: 'c4', name: 'Spider Mite Strike', zones: 'Row 14', status: 'completed', progress: 100, started: '14 days ago',
    product: 'Mite release + soap', rate: '2.0 mL/L', efficacy: 82 as number | null,
    bars: [['Day 0', 79], ['Day 5', 41], ['Day 10', 14]] as [string, number][],
    verdict: 'Suppressed. Monitor for rebound.',
    note: 'Population collapsed by day 10. Keep weekly checks.',
  },
]

type Campaign = typeof DEMO_CAMPAIGNS[0]

const STATUS_PILL: Record<string, [string, string]> = {
  active:    ['Active',     'low'],
  scheduled: ['Scheduled',  'med'],
  completed: ['Completed',  'neutral'],
}

function EfficacyPanel({ c, onNewTask }: { c: Campaign; onNewTask: () => void }) {
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    setAnimated(false)
    const t = setTimeout(() => setAnimated(true), 60)
    return () => clearTimeout(t)
  }, [c.id])

  const effBand = c.efficacy == null ? 'neutral'
    : c.efficacy < 30 ? 'high'
    : c.efficacy <= 60 ? 'med'
    : 'low'
  const effLabel = c.efficacy == null ? '—'
    : c.efficacy < 30 ? 'Low'
    : c.efficacy <= 60 ? 'Moderate'
    : 'Strong'

  return (
    <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 0 }}>
      <div className="sec-head">
        <div>
          <div className="sec-title">{c.name}</div>
          <div className="sec-sub">{c.zones} · started {c.started}</div>
        </div>
        {c.efficacy != null && (
          <span className={`pill pill-${effBand}`} style={{ fontSize: 13 }}>
            {c.efficacy}% · {effLabel}
          </span>
        )}
      </div>

      <div className="panel-sec-label" style={{ marginTop: 22 }}>Before / after risk</div>
      {c.bars.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {c.bars.map(([lbl, val], i) => {
            const col = val >= 70 ? 'var(--risk-high)' : val >= 40 ? 'var(--risk-med)' : 'var(--risk-low)'
            return (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '58px 1fr 44px', alignItems: 'center', gap: 12 }}>
                <span className="mono" style={{ fontSize: 12.5, color: 'var(--mute)' }}>{lbl}</span>
                <span className="pbar" style={{ height: 14, minWidth: 0 }}>
                  <i style={{
                    width: (animated ? val : 0) + '%',
                    background: col,
                    transition: 'width .8s cubic-bezier(.2,.8,.2,1)',
                    transitionDelay: (i * 120) + 'ms',
                  }} />
                </span>
                <span style={{ fontWeight: 700, fontSize: 13, textAlign: 'right' }}>{val}%</span>
              </div>
            )
          })}
          <div style={{ fontSize: 11.5, color: 'var(--positive)', fontWeight: 600, textAlign: 'right' }}>
            ↑ target trajectory
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 13.5, color: 'var(--mute)' }}>
          No measurements yet — campaign not started.
        </div>
      )}

      <div className="panel-sec-label" style={{ marginTop: 24 }}>Verdict</div>
      <div style={{ fontSize: 14, color: 'var(--ink)', fontWeight: 600 }}>{c.verdict}</div>

      <div className="panel-sec-label" style={{ marginTop: 20 }}>Details</div>
      <div className="fc-meta" style={{ margin: 0, border: 'none', padding: 0, gap: 8 }}>
        <div className="m"><span className="k">Product</span><span className="v">{c.product}</span></div>
        <div className="m"><span className="k">Application rate</span><span className="v mono">{c.rate}</span></div>
      </div>
      <div style={{ marginTop: 14, padding: 14, background: 'var(--canvas-soft)', borderRadius: 12, fontSize: 13.5, color: 'var(--body)', lineHeight: 1.5 }}>
        <span style={{ fontWeight: 600, color: 'var(--ink)' }}>Notes · </span>{c.note}
      </div>

      <button className="btn btn-secondary" style={{ marginTop: 18, justifyContent: 'center' }} onClick={onNewTask}>
        Add follow-up task
      </button>
    </div>
  )
}

export function CampaignsClient({ zones, tasks: _tasks }: CampaignsClientProps) {
  const [sel, setSel] = useState<Campaign>(DEMO_CAMPAIGNS[0])
  const [composerOpen, setComposerOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Campaigns</div>
          <div className="page-sub">Track active treatment campaigns and measure efficacy over time.</div>
        </div>
        <button className="btn btn-primary" onClick={() => setComposerOpen(true)}>
          <Icon name="plus" size={16} /> New campaign
        </button>
      </div>

      <div className="row-55-45">
        <div className="card">
          <table className="tbl">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Zones</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Started</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CAMPAIGNS.map((c) => {
                const [lbl, band] = STATUS_PILL[c.status] ?? [c.status, 'neutral']
                return (
                  <tr
                    key={c.id}
                    className="clickable"
                    onClick={() => setSel(c)}
                    style={sel.id === c.id ? { background: 'var(--primary-soft)' } : undefined}
                  >
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ color: 'var(--body)' }}>{c.zones}</td>
                    <td>
                      <span className={`pill pill-${band}`}>
                        {band !== 'neutral' && <span className="pdot" />}
                        {lbl}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <span className="pbar" style={{ width: 70 }}>
                          <i style={{
                            width: c.progress + '%',
                            background: c.status === 'completed' ? 'var(--mute)' : 'var(--ink-deep)',
                          }} />
                        </span>
                        <span style={{ fontSize: 12.5, fontWeight: 600, width: 34 }}>
                          {c.progress ? c.progress + '%' : '—'}
                        </span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--mute)', fontSize: 12.5 }}>{c.started}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <EfficacyPanel c={sel} onNewTask={() => setComposerOpen(true)} />
      </div>

      {composerOpen && (
        <TaskComposer
          zones={zones}
          onClose={() => setComposerOpen(false)}
          onSuccess={(worker) => {
            setComposerOpen(false)
            setToast(`Task assigned to ${worker}`)
          }}
        />
      )}

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
