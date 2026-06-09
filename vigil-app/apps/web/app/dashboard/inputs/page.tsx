'use client'

import { Icon } from '../../../components/dashboard/Icons'
import { AreaLineChart } from '../../../components/dashboard/charts'
import { GaugeMeter, DivergingBars } from '../../../components/dashboard/inputCharts'
import { ComingSoonButton } from '../../../components/dashboard/ComingSoonButton'

function exportPesticideLog() {
  const headers = ['Product', 'Chemical', 'Target', 'Category', 'Used', 'Unit', 'Limit', '% of limit', 'Spend (€)', 'Last applied']
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const lines = PESTICIDES.map((p) =>
    [p.name, p.chem, p.target, p.cat, p.used, p.unit, p.limit, `${p.pctLimit}%`, p.spend, p.lastApplied].map(esc).join(','),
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

/* ---- Demo data ---- */
const PESTICIDES = [
  { id: 'p1', name: 'Mancozeb 80 WP', chem: 'Mancozeb', target: 'Botrytis cinerea', cat: 'Fungicide', used: 42, limit: 60, unit: 'L', price: 8.4, lastApplied: 'Today, Row 14' },
  { id: 'p2', name: 'Abamectin 1.8 EC', chem: 'Abamectin', target: 'Spider Mites', cat: 'Acaricide', used: 18.5, limit: 20, unit: 'L', price: 21.0, lastApplied: '2 d ago, Row 42' },
  { id: 'p3', name: 'Imidacloprid 200 SL', chem: 'Imidacloprid', target: 'Whitefly', cat: 'Insecticide', used: 9, limit: 25, unit: 'L', price: 15.5, lastApplied: '5 d ago, Row 9' },
  { id: 'p4', name: 'Insecticidal Soap', chem: 'Potassium salts', target: 'Aphids', cat: 'Biocontrol', used: 30, limit: 100, unit: 'L', price: 4.2, lastApplied: 'Yesterday, Row 27' },
].map(p => ({ ...p, spend: +(p.used * p.price).toFixed(2), pctLimit: Math.round((p.used / p.limit) * 100) }))

const BUDGET = { spent: +PESTICIDES.reduce((s, p) => s + p.spend, 0).toFixed(2), cap: 1500 }
const SPEND_SERIES = { weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'], values: [180, 240, 210, 320, 286, 290] }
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
  const h = (c: string) => [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]
  const a = h(stops[i]), b = h(stops[i+1])
  const tt = (t - i * seg) / seg
  return `rgb(${a.map((v,j) => Math.round(v+(b[j]-v)*tt)).join(',')})`
}

function PesticideCard({ p }: { p: typeof PESTICIDES[0] }) {
  const [tone, band, note] = limitTone(p.pctLimit)
  const near = p.pctLimit >= 75
  return (
    <div className="card pest-card">
      <div className="pest-head">
        <div>
          <div className="pest-name">{p.name}</div>
          <div className="pest-target">Targets {p.target}</div>
        </div>
        <span className="pest-cat">{p.cat}</span>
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
            {near && <ComingSoonButton className="ask-ai-link" reason="AI assistant coming soon" style={{ opacity: 0.6 }}><Icon name="sparkle" size={13} /> Ask AI</ComingSoonButton>}
          </span>
          <span style={{ fontSize: 12, color: 'var(--mute)', whiteSpace: 'nowrap' }}>€{p.price.toFixed(2)}/{p.unit}</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 4 }}>Last applied: {p.lastApplied}</div>
      </div>
      <ComingSoonButton className="btn btn-secondary btn-sm" reason="Logging applications coming soon" block style={{ marginTop: 2 }}>Log application</ComingSoonButton>
    </div>
  )
}

export default function InputsPage() {
  const ph = PH
  const budgetPct = Math.round((BUDGET.spent / BUDGET.cap) * 100)
  const phPct = ((ph.current - ph.min) / (ph.max - ph.min)) * 100
  const loPct = ((ph.targetLo - ph.min) / (ph.max - ph.min)) * 100
  const hiPct = ((ph.targetHi - ph.min) / (ph.max - ph.min)) * 100
  const phIn = ph.current >= ph.targetLo && ph.current <= ph.targetHi
  const nearLimit = PESTICIDES.filter(p => p.pctLimit >= 75)

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Inputs &amp; Pesticides</div>
          <div className="page-sub">Track chemical usage, cost, regulatory limits and pH balancing across the greenhouse.</div>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-tertiary" onClick={exportPesticideLog} title="Export pesticide log as CSV"><Icon name="download" size={16} /> Export log</button>
          <ComingSoonButton className="btn btn-primary" reason="Logging applications coming soon"><Icon name="plus" size={16} /> Log application</ComingSoonButton>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stat-row" style={{ marginBottom: 16 }}>
        <div className="card stat-card">
          <div className="label">Monthly Spend <span className="info-i">i</span></div>
          <div className="icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary-700)' }}><Icon name="coin" /></div>
          <div className="value">€{Math.round(BUDGET.spent)}</div>
          <div className="delta delta-flat">of €{BUDGET.cap.toLocaleString()} · {budgetPct}% used</div>
        </div>
        <div className="card stat-card">
          <div className="label">Products in Use <span className="info-i">i</span></div>
          <div className="icon" style={{ background: '#f0ecfb', color: '#8b5cf6' }}><Icon name="flask" /></div>
          <div className="value">{PESTICIDES.length}</div>
          <div className="delta delta-flat">across 4 pest targets</div>
        </div>
        <div className="card stat-card">
          <div className="label">Near Legal Limit <span className="info-i">i</span></div>
          <div className="icon" style={{ background: 'var(--risk-med-bg)', color: 'var(--risk-med)' }}><Icon name="target" /></div>
          <div className="value">{nearLimit.length}</div>
          <div className="delta delta-up bad">Abamectin at 92%</div>
        </div>
        <div className="card stat-card">
          <div className="label">pH Balance <span className="info-i">i</span></div>
          <div className="icon" style={{ background: phIn ? 'var(--risk-low-bg)' : 'var(--risk-med-bg)', color: phIn ? 'var(--primary)' : 'var(--risk-med)' }}><Icon name="droplet" /></div>
          <div className="value">{ph.current}</div>
          <div className={`delta ${phIn ? 'delta-down good' : 'delta-up bad'}`}>{phIn ? 'In target range' : 'Out of range'}</div>
        </div>
      </div>

      {/* Budget bar */}
      <div className="card chart-card" style={{ marginBottom: 16 }}>
        <div className="sec-head" style={{ marginBottom: 14 }}>
          <div><div className="sec-title">Pesticide Budget</div><div className="sec-sub">Season-to-date spend vs. allocated budget</div></div>
          <div style={{ textAlign: 'right' }}>
            <div className="display" style={{ fontSize: 22, whiteSpace: 'nowrap' }}>€{BUDGET.spent.toLocaleString()} <span style={{ fontSize: 14, color: 'var(--mute)', fontWeight: 600 }}>/ €{BUDGET.cap.toLocaleString()}</span></div>
            <div style={{ fontSize: 12, color: 'var(--positive)', fontWeight: 600 }}>€{(BUDGET.cap - BUDGET.spent).toLocaleString()} remaining</div>
          </div>
        </div>
        <div className="budget-bar"><i style={{ width: budgetPct + '%' }} /></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11.5, color: 'var(--mute)' }}>
          <span>€0</span><span>{budgetPct}% used</span><span>€{BUDGET.cap.toLocaleString()}</span>
        </div>
      </div>

      {/* Pesticide cards */}
      <div className="sec-title" style={{ fontSize: 18, margin: '4px 2px 14px' }}>Pesticide Usage &amp; Limits</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 20 }}>
        {PESTICIDES.map(p => <PesticideCard key={p.id} p={p} />)}
      </div>

      {/* pH + Field metrics + Spend trend */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* pH Balancer */}
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">pH Balancer</div><div className="sec-sub">Auto-dosing · {ph.status}</div></div>
            <span className={`pill ${ph.auto ? 'pill-low' : 'pill-neutral'}`}><span className="pdot" />{ph.auto ? 'Auto' : 'Manual'}</span>
          </div>
          <div style={{ textAlign: 'center', margin: '18px 0 6px' }}>
            <div className="display" style={{ fontSize: 46, color: phIn ? 'var(--primary)' : 'var(--risk-med)', lineHeight: 1 }}>{ph.current}</div>
            <div style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 4 }}>Target {ph.targetLo}–{ph.targetHi}</div>
          </div>
          <div style={{ position: 'relative', height: 10, borderRadius: 99, background: 'var(--card-soft)', margin: '16px 0 8px', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: loPct + '%', width: (hiPct - loPct) + '%', top: 0, bottom: 0, background: 'var(--primary-soft)' }} />
          </div>
          <div style={{ position: 'relative', height: 18, marginTop: -16 }}>
            <div style={{ position: 'absolute', left: phPct + '%', top: -2, width: 14, height: 14, borderRadius: 99, background: '#fff', border: `3px solid ${phIn ? 'var(--primary)' : 'var(--risk-med)'}`, transform: 'translateX(-50%)', boxShadow: 'var(--sh-card)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--mute)' }}><span>{ph.min}</span><span>{ph.max}</span></div>
          <div className="dbars" style={{ marginTop: 16, height: 50 }}>
            {ph.history.map((v, i) => {
              const t = Math.max(0, Math.min(1, (v - 6) / 1.2))
              return <i key={i} style={{ height: (30 + (v - 6) / 1.5 * 60) + '%', background: rampHex(['#16a34a', '#22c55e', '#f59e0b'], t) }} />
            })}
          </div>
          <div style={{ fontSize: 12, color: 'var(--mute)', marginTop: 8, textAlign: 'center' }}>Last dose: {ph.dosed}</div>
        </div>

        {/* Field Metrics gauge */}
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Field Metrics</div><div className="sec-sub">Soil &amp; climate overview</div></div>
          </div>
          <div style={{ display: 'grid', placeItems: 'center', marginTop: 18 }}>
            <GaugeMeter size={240} segments={[{ w: 55, c: '#22c55e' }, { w: 30, c: '#38bdf8' }, { w: 15, c: '#cbd5d1' }]}
              centerLines={[{ k: 'pH', v: '6.4' }, { k: 'Leaf Temp', v: '26°C' }, { k: 'Water', v: '1060 L' }]} />
          </div>
          <div className="legend-row" style={{ justifyContent: 'center', marginTop: 8 }}>
            <span className="lg"><span className="sw" style={{ background: '#22c55e' }} />pH Level</span>
            <span className="lg"><span className="sw" style={{ background: '#38bdf8' }} />Water</span>
            <span className="lg"><span className="sw" style={{ background: '#cbd5d1' }} />Temp</span>
          </div>
        </div>

        {/* Fertilizer + Spend trend */}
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
          <AreaLineChart values={SPEND_SERIES.values} labels={SPEND_SERIES.weeks} color="#8b5cf6" height={120} unit="€" fmtY={v => '€' + Math.round(v)} />
        </div>
      </div>

      {/* AI / Expert CTA */}
      <div className="card chart-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="ai-orb"><Icon name="sparkle" size={19} /></span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--head)' }}>Not sure which product to use, or worried about limits?</div>
            <div style={{ fontSize: 13, color: 'var(--body)', marginTop: 2 }}>Ask the AI assistant for a treatment recommendation, or escalate to a plant-health expert.</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <ComingSoonButton className="btn btn-secondary" reason="AI assistant coming soon"><Icon name="sparkle" size={16} /> Ask AI</ComingSoonButton>
          <ComingSoonButton className="btn btn-primary" reason="Expert escalation coming soon"><Icon name="users" size={16} /> Ask an Expert</ComingSoonButton>
        </div>
      </div>
    </div>
  )
}
