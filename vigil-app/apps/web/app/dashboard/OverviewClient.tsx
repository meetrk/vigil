'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import Link from 'next/link'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'
import { StatCard } from '../../components/dashboard/StatCard'
import { ZoneGrid } from '../../components/dashboard/ZoneGrid'
import { DetectionFeedItem } from '../../components/dashboard/DetectionFeedItem'
import { ZoneDetailPanel } from '../../components/dashboard/ZoneDetailPanel'
import { TaskComposer } from '../../components/dashboard/TaskComposer'
import { Toast } from '../../components/dashboard/Toast'
import { Icon } from '../../components/dashboard/Icons'
import { RadialFanGauge, AreaLineChart, Donut } from '../../components/dashboard/charts'

/* -------- Sensor demo placeholders (no live sensor integration yet) -------- */
const WEATHER = {
  place: 'Starnberg, DE', day: 'Monday', date: '8 June 2026',
  cond: 'Partly Cloudy', glyph: '⛅', tempC: 24, feels: 23, hi: 27, lo: 16,
}
const HIGHLIGHTS = [
  { k: 'Humidity', v: 80, u: '%', note: 'Optimal range', icon: 'droplet', med: false },
  { k: 'Soil Moisture', v: 68, u: '%', note: 'Holding steady', icon: 'droplet', med: false },
  { k: 'Airflow', v: 3.0, u: 'm/s', note: 'Good ventilation', icon: 'spray', med: false },
  { k: 'CO₂', v: 720, u: 'ppm', note: 'Slightly high', icon: 'spray', med: true },
  { k: 'Light / PAR', v: 412, u: 'µmol', note: 'Mid-day peak', icon: 'zap', med: false },
  { k: 'Leaf Temp', v: 26, u: '°C', note: 'Within target', icon: 'flame', med: false },
]

/* -------- Live-data charts -------- */
const MIX_COLOURS = ['#16a34a', '#0ea5e9', '#8b5cf6', '#eab308', '#ef4444', '#94a3b8']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function computeDetectionSeries(detections: Detection[], now: number) {
  const year = new Date(now).getFullYear()
  const monthIdx = new Date(now).getMonth()
  const values = Array<number>(monthIdx + 1).fill(0)
  for (const d of detections) {
    const ts = new Date(d.ts)
    if (ts.getFullYear() !== year) continue
    const m = ts.getMonth()
    if (m <= monthIdx) values[m] += 1
  }
  const peakIdx = values.reduce((bestIdx, v, i, arr) => (v > arr[bestIdx] ? i : bestIdx), 0)
  return {
    months: MONTHS.slice(0, monthIdx + 1),
    values,
    markerIndex: values[peakIdx] > 0 ? peakIdx : monthIdx,
    markerLabel: values[peakIdx] > 0 ? `${values[peakIdx]} in ${MONTHS[peakIdx]}` : 'No detections yet',
  }
}

function computeDetectionMix(detections: Detection[]) {
  const counts = new Map<string, number>()
  for (const d of detections) counts.set(d.species, (counts.get(d.species) ?? 0) + 1)
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, 5)
  const otherCount = sorted.slice(5).reduce((s, [, c]) => s + c, 0)
  const out = top.map(([k, count], i) => ({ k, count, c: MIX_COLOURS[i % MIX_COLOURS.length] }))
  if (otherCount > 0) out.push({ k: 'Other', count: otherCount, c: MIX_COLOURS[5] })
  return out
}

function computeHealth(zones: Zone[], detections: Detection[], now: number) {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
  const recent = detections.filter((d) => now - new Date(d.ts).getTime() < sevenDaysMs)
  const sevByZone = new Map<string, Severity>()
  for (const d of recent) {
    const cur = sevByZone.get(d.zone_id)
    const rank: Record<Severity, number> = { low: 1, medium: 2, high: 3 }
    if (!cur || rank[d.severity as Severity] > rank[cur]) sevByZone.set(d.zone_id, d.severity as Severity)
  }
  let healthy = 0, watch = 0, critical = 0
  for (const z of zones) {
    const s = sevByZone.get(z.id)
    if (s === 'high') critical += 1
    else if (s === 'medium') watch += 1
    else healthy += 1
  }
  const total = Math.max(1, zones.length)
  const rawScore = 100 - (critical * 10 + watch * 4) / total * 10
  const score = Math.max(20, Math.min(100, Math.round(rawScore)))
  const sub =
    critical > 0
      ? `${critical} zone${critical === 1 ? '' : 's'} critical — act fast`
      : watch > 0
        ? `${watch} watch zone${watch === 1 ? '' : 's'} — monitor`
        : 'Stable — no high-severity hotspots'
  return { score, sub, healthy, watch, critical }
}

/* -------- Stats -------- */
type Severity = 'low' | 'medium' | 'high'

function computeStats(zones: Zone[], detections: Detection[], tasks: TreatmentTask[], now: number) {
  const todayMs = 24 * 60 * 60 * 1000
  const sevenDaysMs = 7 * todayMs
  const totalDetections = detections.length
  const todayDetections = detections.filter(d => now - new Date(d.ts).getTime() < todayMs).length
  const recentHighZoneIds = new Set(
    detections.filter(d => d.severity === 'high' && now - new Date(d.ts).getTime() < sevenDaysMs).map(d => d.zone_id)
  )
  const pendingTasks = tasks.filter(t => t.status === 'pending')
  const scoutedToday = new Set(detections.filter(d => now - new Date(d.ts).getTime() < todayMs).map(d => d.zone_id)).size
  return {
    totalDetections, todayDetections,
    activeHotspots: recentHighZoneIds.size,
    tasksPending: pendingTasks.length,
    tasksUrgent: pendingTasks.filter(t => t.priority === 'urgent').length,
    scoutedToday, totalZones: zones.length,
  }
}

function computeRanking(zones: Zone[], detections: Detection[], now: number) {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
  return zones.map(zone => {
    const recent = detections.filter(d => d.zone_id === zone.id && now - new Date(d.ts).getTime() < sevenDaysMs)
    const score = Math.min(100, recent.length * 10)
    const speciesCount: Record<string, number> = {}
    for (const d of recent) speciesCount[d.species] = (speciesCount[d.species] ?? 0) + 1
    const topSpecies = Object.entries(speciesCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
    const severity: Severity = recent.some(d => d.severity === 'high') ? 'high' : recent.some(d => d.severity === 'medium') ? 'medium' : 'low'
    return { zone, score, topSpecies, severity }
  }).filter(z => z.score > 0).sort((a, b) => b.score - a.score).slice(0, 5)
}

/* -------- Weather hero -------- */
function WeatherHero() {
  const [unit, setUnit] = useState<'C' | 'F'>('C')
  const t = unit === 'C' ? WEATHER.tempC : Math.round(WEATHER.tempC * 9 / 5 + 32)
  return (
    <div className="card weather-hero">
      <div className="wx-top">
        <span className="wx-place"><Icon name="pin" size={14} /> {WEATHER.place}</span>
        <div className="miniseg">
          <button className={unit === 'C' ? 'on' : ''} onClick={() => setUnit('C')}>°C</button>
          <button className={unit === 'F' ? 'on' : ''} onClick={() => setUnit('F')}>°F</button>
        </div>
      </div>
      <div className="wx-main">
        <div className="wx-left">
          <div className="wx-day">{WEATHER.day}</div>
          <div className="wx-date">{WEATHER.date}</div>
          <div className="wx-temp">{t}<small>°{unit}</small></div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="wx-glyph">{WEATHER.glyph}</div>
          <div className="wx-cond">{WEATHER.cond}</div>
          <div className="wx-feels">Feels like {WEATHER.feels}°</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
        {([['High', WEATHER.hi + '°', '#f59e0b'], ['Low', WEATHER.lo + '°', '#38bdf8'], ['Sunrise', '05:08', '#f59e0b'], ['Sunset', '21:32', '#8b5cf6']] as [string, string, string][]).map(([k, v, c], i) => (
          <div key={i} style={{ flex: 1, background: 'var(--card-soft)', border: '1px solid var(--border)', borderRadius: 12, padding: '11px 13px' }}>
            <div style={{ fontSize: 11.5, color: 'var(--mute)', fontWeight: 600, marginBottom: 5 }}><span style={{ color: c }}>■</span> {k}</div>
            <div className="display" style={{ fontSize: 19, color: 'var(--head)' }}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------- Climate highlights -------- */
function HighlightTiles() {
  return (
    <div className="card chart-card">
      <div className="sec-head" style={{ marginBottom: 16 }}>
        <div><div className="sec-title">Today's Climate</div><div className="sec-sub">Live greenhouse sensor readings</div></div>
      </div>
      <div className="hl-grid">
        {HIGHLIGHTS.map((h, i) => (
          <div className="hl-tile" key={i}>
            <div className="hl-k"><Icon name={h.icon} size={15} /> {h.k}</div>
            <div className="hl-v">{h.v}<small> {h.u}</small></div>
            <div className="hl-note" style={{ color: h.med ? 'var(--risk-med)' : 'var(--mute)' }}>{h.note}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------- Main component -------- */
interface OverviewClientProps {
  zones: Zone[]
  initialDetections: Detection[]
  tasks: TreatmentTask[]
}

export function OverviewClient({ zones, initialDetections, tasks: initialTasks }: OverviewClientProps) {
  const [detections, setDetections] = useState(initialDetections)
  const [tasks, setTasks] = useState(initialTasks)
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{ zoneId?: string; pest?: string }>({})
  const [toast, setToast] = useState<{ message: string; sub: string } | null>(null)

  const pollDetections = useCallback(async () => {
    try {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
      const res = await fetch(`/api/detections?since=${encodeURIComponent(fiveMinAgo)}`)
      if (res.ok) {
        const fresh: Detection[] = await res.json()
        if (fresh.length > 0) {
          setDetections(prev => {
            const existingIds = new Set(prev.map(d => d.id))
            const newOnes = fresh.filter(d => !existingIds.has(d.id))
            return newOnes.length === 0 ? prev : [...newOnes, ...prev]
          })
        }
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const iv = setInterval(pollDetections, 5000)
    return () => clearInterval(iv)
  }, [pollDetections])

  // Stable timestamp ref — captured once on mount to avoid SSR/client mismatch
  const nowRef = useRef(0)
  useEffect(() => { if (nowRef.current === 0) nowRef.current = Date.now() }, [])

  const stats = useMemo(() => computeStats(zones, detections, tasks, nowRef.current || Date.now()), [zones, detections, tasks])
  const ranking = useMemo(() => computeRanking(zones, detections, nowRef.current || Date.now()), [zones, detections])
  const series = useMemo(() => computeDetectionSeries(detections, nowRef.current || Date.now()), [detections])
  const mix = useMemo(() => computeDetectionMix(detections), [detections])
  const mixTotal = mix.reduce((s, m) => s + m.count, 0)
  const health = useMemo(() => computeHealth(zones, detections, nowRef.current || Date.now()), [zones, detections])
  const feedDetections = [...detections].sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()).slice(0, 8)

  function openComposer(prefill: { zoneId?: string; pest?: string }) {
    setComposerPrefill(prefill); setComposerOpen(true)
  }
  function handleTaskSuccess(workerName: string) {
    setToast({ message: `Task assigned to ${workerName}`, sub: 'Worker notified' })
    fetch('/api/tasks').then(r => r.json()).then(setTasks).catch(() => {})
  }

  return (
    <div className="content-inner">
      {/* Page header */}
      <div className="page-head">
        <div>
          <div className="page-title">Good morning, leader 👋</div>
          <div className="page-sub">Optimise your greenhouse operations with real-time pest intelligence.</div>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-primary" onClick={() => openComposer({})}><Icon name="plus" size={16} /> Assign task</button>
        </div>
      </div>

      {/* Hero: weather + climate */}
      <div className="ov-hero" style={{ marginBottom: 16 }}>
        <WeatherHero />
        <HighlightTiles />
      </div>

      {/* Stat cards */}
      <div className="stat-row" style={{ marginBottom: 16 }}>
        <StatCard label="Total Detections" value={stats.totalDetections} deltaDir="up" good={false} deltaLabel={`+${stats.todayDetections} today`} icon="pin" iconBg="var(--risk-high-bg)" iconColor="var(--risk-high)" />
        <StatCard label="Active Hotspots" value={stats.activeHotspots} deltaDir="up" good={false} deltaLabel="high severity zones (7d)" icon="flame" iconBg="var(--risk-med-bg)" iconColor="var(--risk-med)" />
        <StatCard label="Tasks Pending" value={stats.tasksPending} deltaDir="flat" deltaLabel={`${stats.tasksUrgent} urgent`} icon="clipboard" iconBg="var(--primary-soft)" iconColor="var(--primary-700)" />
        <StatCard label="Rows Scouted" value={stats.scoutedToday} total={stats.totalZones} deltaDir="up" good deltaLabel={stats.totalZones > 0 ? `${Math.round((stats.scoutedToday / stats.totalZones) * 100)}% of greenhouse` : '0% of greenhouse'} icon="rows" iconBg="#e8f1fb" iconColor="#0ea5e9" />
      </div>

      {/* 3-col: health gauge + detection trend + detection mix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr)', gap: 16, marginBottom: 16 }}>
        <div className="card chart-card">
          <div className="sec-head"><div><div className="sec-title">Greenhouse Health</div><div className="sec-sub">{health.sub}</div></div></div>
          <div style={{ display: 'grid', placeItems: 'center', marginTop: 8 }}>
            <RadialFanGauge value={health.score} max={100} mode="value" size={250} centerBig={health.score + '%'} centerSub="Health score" />
          </div>
          <div className="legend-row" style={{ justifyContent: 'center', marginTop: 4 }}>
            {[{ k: 'Healthy rows', v: health.healthy, c: '#22c55e' }, { k: 'Watch', v: health.watch, c: '#8b5cf6' }, { k: 'Critical', v: health.critical, c: '#ef4444' }].map((l, i) => (
              <span className="lg" key={i}><span className="sw" style={{ background: l.c }} />{l.k} <span className="v">{l.v}</span></span>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Detection Trend</div><div className="sec-sub">Monthly detections · {stats.totalDetections} total this season</div></div>
            <span className="selector">{new Date(nowRef.current || Date.now()).getFullYear()} <Icon name="chevright" size={14} /></span>
          </div>
          <AreaLineChart values={series.values} labels={series.months} color="#16a34a" height={232} markerIndex={series.markerIndex} markerLabel={series.markerLabel} />
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 10 }}><div><div className="sec-title">Detection Mix</div><div className="sec-sub">By pest type · season to date</div></div></div>
          <div className="donut-wrap" style={{ justifyContent: 'center' }}>
            <Donut size={158} thickness={24} centerBig={String(mixTotal || stats.totalDetections)} centerSub="total"
              segments={mix.length > 0 ? mix.map(m => ({ k: m.k, v: m.count, c: m.c })) : [{ k: 'No detections', v: 1, c: '#e6ece8' }]} />
          </div>
          <div className="legend-row" style={{ flexDirection: 'column', gap: 8, marginTop: 14 }}>
            {mix.length === 0 ? (
              <span className="lg" style={{ color: 'var(--mute)' }}>No detections logged yet</span>
            ) : mix.map(m => (
              <span className="lg" key={m.k} style={{ justifyContent: 'space-between', width: '100%' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><span className="sw" style={{ background: m.c }} />{m.k}</span>
                <span className="v">{m.count} · {Math.round(m.count / mixTotal * 100)}%</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Floor plan + live feed */}
      <div className="row-60-40" style={{ marginBottom: 16 }}>
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div><div className="sec-title">Floor Plan Heatmap</div><div className="sec-sub">Live risk across {zones.length} rows · click a zone</div></div>
            <Link href="/dashboard/floor-plan" className="link-arrow" style={{ textDecoration: 'none' }}>Full floor plan <Icon name="arrowright" size={14} /></Link>
          </div>
          <ZoneGrid zones={zones} detections={detections} height={392} selectedZoneId={selectedZone?.id ?? null} onZoneClick={setSelectedZone} showLink={false} />
        </div>

        <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column' }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div className="sec-title" style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              Live Detections <span className="badge-live"><span className="dot" />Live</span>
            </div>
          </div>
          <div className="feed" style={{ maxHeight: 392, overflowY: 'auto', flex: 1 }}>
            {feedDetections.length === 0
              ? <div style={{ textAlign: 'center', color: 'var(--mute)', fontSize: 13.5, padding: '40px 0' }}>No detections yet. Workers will appear here as they scout.</div>
              : feedDetections.map(d => {
                  const zone = zones.find(z => z.id === d.zone_id)
                  return <DetectionFeedItem key={d.id} detection={d} zoneLabel={zone?.label} onClick={() => zone && setSelectedZone(zone)} />
                })}
          </div>
        </div>
      </div>

      {/* Risk ranking */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="sec-head" style={{ padding: '18px 20px 14px' }}>
          <div className="sec-title">Risk Ranking</div>
          <Link href="/dashboard/floor-plan" className="link-arrow" style={{ textDecoration: 'none' }}>Floor plan <Icon name="arrowright" size={14} /></Link>
        </div>
        <table className="tbl">
          <thead><tr><th style={{ width: 44 }}>#</th><th>Zone</th><th>Risk</th><th>Top pest</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
          <tbody>
            {ranking.length === 0
              ? <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--mute)', padding: 24 }}>No high-risk zones detected</td></tr>
              : ranking.map(({ zone, score, topSpecies, severity }, i) => {
                  const scoreColor = severity === 'high' ? 'var(--risk-high)' : severity === 'medium' ? 'var(--risk-med)' : 'var(--risk-low)'
                  return (
                    <tr key={zone.id} className="clickable" onClick={() => setSelectedZone(zone)}>
                      <td><span className="rank-badge">{i + 1}</span></td>
                      <td style={{ fontWeight: 600 }}>{zone.label}</td>
                      <td>
                        <span className="score">
                          <span className="num" style={{ color: scoreColor }}>{score}</span>
                          <span className="bar"><i style={{ width: score + '%', background: scoreColor }} /></span>
                        </span>
                      </td>
                      <td style={{ fontStyle: 'italic', fontSize: 13 }}>{topSpecies}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); openComposer({ zoneId: zone.id, pest: topSpecies }) }}>Assign</button>
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>

      {selectedZone && (
        <ZoneDetailPanel zone={selectedZone} detections={detections.filter(d => d.zone_id === selectedZone.id)} logs={[]} tasks={tasks.filter(t => t.zone_id === selectedZone.id)} onClose={() => setSelectedZone(null)}
          onAssignTask={() => openComposer({ zoneId: selectedZone.id })} />
      )}
      {composerOpen && (
        <TaskComposer zones={zones} prefillZoneId={composerPrefill.zoneId} prefillPest={composerPrefill.pest}
          onClose={() => setComposerOpen(false)} onSuccess={handleTaskSuccess} />
      )}
      {toast && <Toast message={toast.message} sub={toast.sub} onDismiss={() => setToast(null)} />}
    </div>
  )
}
