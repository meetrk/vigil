'use client'

import { Icon } from '../../../components/dashboard/Icons'
import { InfoCircleOutlined } from '@ant-design/icons'
import { AreaLineChart } from '../../../components/dashboard/charts'
import { GaugeMeter, DivergingBars } from '../../../components/dashboard/inputCharts'
import { ComingSoonButton } from '../../../components/dashboard/ComingSoonButton'

export interface InputsClientData {
  pesticides: Array<{
    id: string
    name: string
    chemical: string
    target: string
    category: string
    unit: string
    used: number
    limit: number
    price: number
    last_applied_label: string | null
  }>
  spendSeries: { weeks: string[]; values: number[] }
}

const BUDGET_CAP = 1500
const PH = { current: 6.4, targetLo: 5.8, targetHi: 6.5, min: 4, max: 8, auto: true, status: 'Stable', dosed: '12 mL acid · 2 h ago', history: [6.9, 6.7, 6.6, 6.5, 6.4, 6.4, 6.3] }

function limitTone(pct: number): [string, string, string] {
  if (pct >= 90) return ['var(--risk-high)', 'high', 'At legal limit']
  if (pct >= 75) return ['var(--risk-med)', 'med', 'Near limit']
  return ['var(--primary)', 'low', 'Within limit']
}

function rampHex(stops: string[], t: number): string {
  t = Math.max(0, Math.min(1, t))
  const seg = 1 / (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(t / seg))
  const h = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
  const a = h(stops[i]), b = h(stops[i + 1])
  const tt = (t - i * seg) / seg
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * tt)).join(',')})`
}

type Pesticide = InputsClientData['pesticides'][number] & { spend: number; pctLimit: number }

function PesticideCard({ p }: { p: Pesticide }) {
  const [tone, band, note] = limitTone(p.pctLimit)
  const near = p.pctLimit >= 75
  return (
    <div className="card pest-card">
      <div className="pest-head">
        <div>
          <div className="pest-name">{p.name}</div>
          <div className="pest-target">Targets {p.target}</div>
        </div>
        <span className="pest-cat">{p.category}</span>
      </div>
      <div className="pest-grid">
        <div className="pest-stat"><span className="k">Used this season</span><span className="v">{p.used} <span style={{ fontSize: 13, color: 'var(--mute)' }}>{p.unit}</span></span></div>
        <div className="pest-stat"><span className="k">Spend</span><span className="v">€{p.spend.toLocaleString()}</span></div>
      </div>
      <div>
        <div className="pest-row" style={{ marginBottom: 6 }}>
          <span style={{ color: 'var(--mute)', fontWeight: 600 }}>Regulatory limit</span>
          <span style={{ fontWeight: 700, color: tone }}>{p.used} / {p.limit} {p.unit} · {p.pctLimit}%</span>
        </div>
        <div className="pest-limit-track"><i style={{ width: p.pctLimit + '%', background: tone }} /></div>
        <div className="pest-row" style={{ marginTop: 7 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span className={`pill pill-${band}`} style={{ fontSize: 11 }}>
              {near && <span className="pdot" />}{note}
            </span>
          </span>
          <span style={{ fontSize: 12, color: 'var(--mute)', whiteSpace: 'nowrap' }}>€{p.price.toFixed(2)}/{p.unit}</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 4 }}>Last applied: {p.last_applied_label ?? '—'}</div>
      </div>
      <ComingSoonButton className="btn btn-secondary btn-sm" reason="Logging applications coming soon" block style={{ marginTop: 2 }}>Log application</ComingSoonButton>
    </div>
  )
}

export function InputsClient({ data }: { data: InputsClientData }) {
  const enriched: Pesticide[] = data.pesticides.map((p) => ({
    ...p,
    spend: +(p.used * p.price).toFixed(2),
    pctLimit: p.limit > 0 ? Math.round((p.used / p.limit) * 100) : 0,
  }))
  const totalSpend = +enriched.reduce((s, p) => s + p.spend, 0).toFixed(2)
  const budgetPct = Math.round((totalSpend / BUDGET_CAP) * 100)
  const nearLimit = enriched.filter((p) => p.pctLimit >= 75)
  const distinctTargets = new Set(enriched.map((p) => p.target)).size
  const peakNear = nearLimit.length > 0 ? `${nearLimit[0].chemical} at ${nearLimit[0].pctLimit}%` : 'All within limits'

  const phPct = ((PH.current - PH.min) / (PH.max - PH.min)) * 100
  const loPct = ((PH.targetLo - PH.min) / (PH.max - PH.min)) * 100
  const hiPct = ((PH.targetHi - PH.min) / (PH.max - PH.min)) * 100
  const phIn = PH.current >= PH.targetLo && PH.current <= PH.targetHi

  function exportPesticideLog() {
    const headers = ['Product', 'Chemical', 'Target', 'Category', 'Used', 'Unit', 'Limit', '% of limit', 'Spend (€)', 'Last applied']
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
    const lines = enriched.map((p) =>
      [p.name, p.chemical, p.target, p.category, p.used, p.unit, p.limit, `${p.pctLimit}%`, p.spend, p.last_applied_label ?? '—']
        .map(esc)
        .join(','),
    )
    const csv = [headers.map(esc).join(','), ...lines].join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `vigil-pesticide-log-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Inputs &amp; Pesticides</div>
          <div className="page-sub">Track chemical usage, cost, regulatory limits and pH balancing across the greenhouse.</div>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-tertiary" onClick={exportPesticideLog} title="Export pesticide log as CSV" disabled={enriched.length === 0}><Icon name="download" size={16} /> Export log</button>
          <ComingSoonButton className="btn btn-primary" reason="Logging applications coming soon"><Icon name="plus" size={16} /> Log application</ComingSoonButton>
        </div>
      </div>

      <div className="stat-row" style={{ marginBottom: 16 }}>
        <div className="card stat-card">
          <div className="label">Monthly Spend <InfoCircleOutlined className="info-i" /></div>
          <div className="icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary-700)' }}><Icon name="coin" /></div>
          <div className="value">€{Math.round(totalSpend)}</div>
          <div className="delta delta-flat">of €{BUDGET_CAP.toLocaleString()} · {budgetPct}% used</div>
        </div>
        <div className="card stat-card">
          <div className="label">Products in Use <InfoCircleOutlined className="info-i" /></div>
          <div className="icon" style={{ background: '#f0ecfb', color: '#8b5cf6' }}><Icon name="flask" /></div>
          <div className="value">{enriched.length}</div>
          <div className="delta delta-flat">across {distinctTargets} pest target{distinctTargets === 1 ? '' : 's'}</div>
        </div>
        <div className="card stat-card">
          <div className="label">Near Legal Limit <InfoCircleOutlined className="info-i" /></div>
          <div className="icon" style={{ background: 'var(--risk-med-bg)', color: 'var(--risk-med)' }}><Icon name="target" /></div>
          <div className="value">{nearLimit.length}</div>
          <div className={nearLimit.length > 0 ? 'delta delta-up bad' : 'delta delta-flat'}>{peakNear}</div>
        </div>
        <div className="card stat-card">
          <div className="label">pH Balance <InfoCircleOutlined className="info-i" /></div>
          <div className="icon" style={{ background: phIn ? 'var(--risk-low-bg)' : 'var(--risk-med-bg)', color: phIn ? 'var(--primary)' : 'var(--risk-med)' }}><Icon name="droplet" /></div>
          <div className="value">{PH.current}</div>
          <div className={`delta ${phIn ? 'delta-down good' : 'delta-up bad'}`}>{phIn ? 'In target range' : 'Out of range'}</div>
        </div>
      </div>

      <div className="card chart-card" style={{ marginBottom: 16 }}>
        <div className="sec-head" style={{ marginBottom: 14 }}>
          <div><div className="sec-title">Pesticide Budget</div><div className="sec-sub">Season-to-date spend vs. allocated budget</div></div>
          <div style={{ textAlign: 'right' }}>
            <div className="display" style={{ fontSize: 22, whiteSpace: 'nowrap' }}>€{totalSpend.toLocaleString()} <span style={{ fontSize: 14, color: 'var(--mute)', fontWeight: 600 }}>/ €{BUDGET_CAP.toLocaleString()}</span></div>
            <div style={{ fontSize: 12, color: 'var(--positive)', fontWeight: 600 }}>€{Math.max(0, BUDGET_CAP - totalSpend).toLocaleString()} remaining</div>
          </div>
        </div>
        <div className="budget-bar"><i style={{ width: Math.min(100, budgetPct) + '%' }} /></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11.5, color: 'var(--mute)' }}>
          <span>€0</span><span>{budgetPct}% used</span><span>€{BUDGET_CAP.toLocaleString()}</span>
        </div>
      </div>

      <div className="sec-title" style={{ fontSize: 18, margin: '4px 2px 14px' }}>Pesticide Usage &amp; Limits</div>
      {enriched.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--mute)', marginBottom: 20 }}>
          No pesticide inventory configured yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 20 }}>
          {enriched.map((p) => <PesticideCard key={p.id} p={p} />)}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">pH Balancer</div><div className="sec-sub">Auto-dosing · {PH.status}</div></div>
            <span className={`pill ${PH.auto ? 'pill-low' : 'pill-neutral'}`}><span className="pdot" />{PH.auto ? 'Auto' : 'Manual'}</span>
          </div>
          <div style={{ textAlign: 'center', margin: '18px 0 6px' }}>
            <div className="display" style={{ fontSize: 46, color: phIn ? 'var(--primary)' : 'var(--risk-med)', lineHeight: 1 }}>{PH.current}</div>
            <div style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 4 }}>Target {PH.targetLo}–{PH.targetHi}</div>
          </div>
          <div style={{ position: 'relative', height: 10, borderRadius: 99, background: 'var(--card-soft)', margin: '16px 0 8px', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: loPct + '%', width: (hiPct - loPct) + '%', top: 0, bottom: 0, background: 'var(--primary-soft)' }} />
          </div>
          <div style={{ position: 'relative', height: 18, marginTop: -16 }}>
            <div style={{ position: 'absolute', left: phPct + '%', top: -2, width: 14, height: 14, borderRadius: 99, background: '#fff', border: `3px solid ${phIn ? 'var(--primary)' : 'var(--risk-med)'}`, transform: 'translateX(-50%)', boxShadow: 'var(--sh-card)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--mute)' }}><span>{PH.min}</span><span>{PH.max}</span></div>
          <div className="dbars" style={{ marginTop: 16, height: 50 }}>
            {PH.history.map((v, i) => {
              const t = Math.max(0, Math.min(1, (v - 6) / 1.2))
              return <i key={i} style={{ height: (30 + (v - 6) / 1.5 * 60) + '%', background: rampHex(['#16a34a', '#22c55e', '#f59e0b'], t) }} />
            })}
          </div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 8, textAlign: 'center' }}>Last dose: {PH.dosed}</div>
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Field Metrics</div><div className="sec-sub">Soil &amp; climate overview</div></div>
          </div>
          <div style={{ display: 'grid', placeItems: 'center', marginTop: 18 }}>
            <GaugeMeter size={240} segments={[{ w: 55, c: '#22c55e' }, { w: 30, c: '#38bdf8' }, { w: 15, c: '#cbd5d1' }]}
              centerLines={[{ k: 'pH', v: String(PH.current) }, { k: 'Leaf Temp', v: '26°C' }, { k: 'Water', v: '1060 L' }]} />
          </div>
          <div className="legend-row" style={{ justifyContent: 'center', marginTop: 8 }}>
            <span className="lg"><span className="sw" style={{ background: '#22c55e' }} />pH Level</span>
            <span className="lg"><span className="sw" style={{ background: '#38bdf8' }} />Water</span>
            <span className="lg"><span className="sw" style={{ background: '#cbd5d1' }} />Temp</span>
          </div>
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Fertilizer Level</div><div className="sec-sub">Current dosage intensity</div></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 8 }}>
            <span className="display" style={{ fontSize: 20 }}>Moderate–High</span>
          </div>
          <div style={{ marginTop: 12 }}><DivergingBars count={42} fill={74} height={64} /></div>
          <div style={{ height: 1, background: 'var(--border)', margin: '18px 0' }} />
          <div className="sec-title" style={{ fontSize: 14, marginBottom: 10 }}>Weekly Spend</div>
          {data.spendSeries.values.some((v) => v > 0) ? (
            <AreaLineChart values={data.spendSeries.values} labels={data.spendSeries.weeks} color="#8b5cf6" height={120} unit="€" fmtY={(v) => '€' + Math.round(v)} />
          ) : (
            <div style={{ height: 120, display: 'grid', placeItems: 'center', color: 'var(--mute)', fontSize: 13 }}>
              No applications logged in the last 6 weeks
            </div>
          )}
        </div>
      </div>

      <div className="card chart-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="ai-orb"><Icon name="sparkle" size={19} /></span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--head)' }}>Not sure which product to use, or worried about limits?</div>
            <div style={{ fontSize: 13, color: 'var(--body)', marginTop: 2 }}>Ask the AI assistant for a treatment recommendation — open it from the sparkle in the topbar.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
