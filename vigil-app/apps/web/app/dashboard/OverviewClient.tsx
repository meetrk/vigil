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

/* -------- Demo data (weather + health + charts) -------- */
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
const HEALTH = { score: 87, sub: 'Stable — balanced climate & low pressure' }
const DETECT_SERIES = {
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  values: [18, 22, 27, 24, 20, 31],
  markerIndex: 5, markerLabel: '31 in June',
}
const DETECTION_MIX = [
  { k: 'Botrytis', count: 54, c: '#16a34a' },
  { k: 'Spider Mites', count: 38, c: '#0ea5e9' },
  { k: 'Whitefly', count: 31, c: '#8b5cf6' },
  { k: 'Aphids', count: 19, c: '#eab308' },
]
const DETECT_TOTAL = DETECTION_MIX.reduce((s, m) => s + m.count, 0)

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
          <div className="sec-head"><div><div className="sec-title">Greenhouse Health</div><div className="sec-sub">{HEALTH.sub}</div></div></div>
          <div style={{ display: 'grid', placeItems: 'center', marginTop: 8 }}>
            <RadialFanGauge value={HEALTH.score} max={100} mode="value" size={250} centerBig={HEALTH.score + '%'} centerSub="Health score" />
          </div>
          <div className="legend-row" style={{ justifyContent: 'center', marginTop: 4 }}>
            {[{ k: 'Healthy rows', v: 64, c: '#22c55e' }, { k: 'Watch', v: 8, c: '#8b5cf6' }, { k: 'Critical', v: 12, c: '#38bdf8' }].map((l, i) => (
              <span className="lg" key={i}><span className="sw" style={{ background: l.c }} />{l.k} <span className="v">{l.v}</span></span>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Detection Trend</div><div className="sec-sub">Monthly detections · {DETECT_TOTAL} total this season</div></div>
            <span className="selector">2026 <Icon name="chevright" size={14} /></span>
          </div>
          <AreaLineChart values={DETECT_SERIES.values} labels={DETECT_SERIES.months} color="#16a34a" height={232} markerIndex={DETECT_SERIES.markerIndex} markerLabel={DETECT_SERIES.markerLabel} />
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 10 }}><div><div className="sec-title">Detection Mix</div><div className="sec-sub">By pest type · season to date</div></div></div>
          <div className="donut-wrap" style={{ justifyContent: 'center' }}>
            <Donut size={158} thickness={24} centerBig={String(stats.totalDetections || DETECT_TOTAL)} centerSub="total"
              segments={DETECTION_MIX.map(m => ({ k: m.k, v: m.count, c: m.c }))} />
          </div>
          <div className="legend-row" style={{ flexDirection: 'column', gap: 8, marginTop: 14 }}>
            {DETECTION_MIX.map(m => (
              <span className="lg" key={m.k} style={{ justifyContent: 'space-between', width: '100%' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><span className="sw" style={{ background: m.c }} />{m.k}</span>
                <span className="v">{m.count} · {Math.round(m.count / DETECT_TOTAL * 100)}%</span>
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
