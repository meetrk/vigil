'use client'

import { useState, useEffect, useRef } from 'react'

/* ---------- helpers ---------- */
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg - 90) * (Math.PI / 180)
  const r3 = (n: number) => Math.round(n * 1000) / 1000
  return [r3(cx + r * Math.cos(a)), r3(cy + r * Math.sin(a))]
}
function lerpColor(c1: string, c2: string, t: number): string {
  const h = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
  const a = h(c1), b = h(c2)
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`
}
function rampColor(stops: string[], t: number): string {
  t = Math.max(0, Math.min(1, t))
  const seg = 1 / (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(t / seg))
  return lerpColor(stops[i], stops[i + 1], (t - i * seg) / seg)
}

/* ---------- RadialFanGauge ---------- */
export function RadialFanGauge({ value, max, bars = 44, mode = 'value', size = 260, centerBig, centerSub, stops, trackArc = 180 }: {
  value: number; max: number; bars?: number; mode?: 'value' | 'spectrum'; size?: number
  centerBig?: string; centerSub?: string; stops?: string[]; trackArc?: number
}) {
  const N = bars, W = size, H = W * 0.62, cx = W / 2, cy = H - 6
  const rOut = W / 2 - 6, rIn = rOut - W * 0.13
  const startA = -trackArc / 2, endA = trackArc / 2
  const filled = Math.round((value / max) * N)
  const palette = stops ?? ['#0ea5e9', '#8b5cf6', '#22c55e']
  const lines: React.ReactNode[] = []
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1)
    const deg = startA + (endA - startA) * t
    const [x1, y1] = polar(cx, cy, rIn, deg)
    const [x2, y2] = polar(cx, cy, rOut, deg)
    const color = mode === 'value'
      ? i < filled ? rampColor(['#86efac', '#22c55e', '#15803d'], t) : '#e8ede9'
      : rampColor(palette, t)
    lines.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={Math.max(3, W * 0.018)} strokeLinecap="round" />)
  }
  let knob: React.ReactNode = null
  if (mode === 'value') {
    const deg = startA + (endA - startA) * (value / max)
    const [kx, ky] = polar(cx, cy, (rIn + rOut) / 2, deg)
    knob = <circle cx={kx} cy={ky} r={W * 0.032} fill="#fff" stroke="#15803d" strokeWidth="3" />
  }
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <svg width={W} height={H}>{lines}{knob}</svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: H * 0.12, textAlign: 'center' }}>
        <div className="display" style={{ fontSize: W * 0.17, color: 'var(--head)', lineHeight: 1 }}>{centerBig}</div>
        {centerSub && <div style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 4 }}>{centerSub}</div>}
      </div>
    </div>
  )
}

/* ---------- AreaLineChart ---------- */
export function AreaLineChart({ values, labels, color = '#16a34a', height = 260, yMax, yMin, unit, markerIndex, markerLabel, fmtY }: {
  values: number[]; labels: string[]; color?: string; height?: number; yMax?: number; yMin?: number
  unit?: string; markerIndex?: number; markerLabel?: string; fmtY?: (v: number) => string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(640)
  const [hover, setHover] = useState<number | null>(markerIndex ?? null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el); setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  const H = height, col = color
  const padL = 40, padR = 14, padT = 18, padB = 30
  const max = yMax ?? Math.ceil(Math.max(...values) * 1.15 / 50) * 50
  const min = yMin ?? 0
  const iw = w - padL - padR, ih = H - padT - padB
  const xAt = (i: number) => padL + (i / (values.length - 1)) * iw
  const yAt = (v: number) => padT + ih - ((v - min) / (max - min)) * ih
  const pts = values.map((v, i): [number, number] => [xAt(i), yAt(v)])
  function smooth(p: [number, number][]): string {
    if (p.length < 2) return ''
    let d = `M ${p[0][0]} ${p[0][1]}`
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6
      d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`
    }
    return d
  }
  const line = smooth(pts)
  const area = `${line} L ${xAt(values.length - 1)} ${padT + ih} L ${padL} ${padT + ih} Z`
  const gid = 'ag' + col.replace(/[^a-z0-9]/gi, '')
  function onMove(e: React.MouseEvent) {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = e.clientX - r.left
    let best = 0, bd = 1e9
    for (let i = 0; i < values.length; i++) { const d = Math.abs(xAt(i) - x); if (d < bd) { bd = d; best = i } }
    setHover(best)
  }
  return (
    <div ref={ref} style={{ width: '100%', position: 'relative' }} onMouseMove={onMove} onMouseLeave={() => setHover(markerIndex ?? null)}>
      <svg width={w} height={H} style={{ display: 'block' }}>
        <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={col} stopOpacity="0.22" /><stop offset="100%" stopColor={col} stopOpacity="0" />
        </linearGradient></defs>
        {Array.from({ length: 5 }).map((_, i) => {
          const v = min + (max - min) * (i / 4), y = yAt(v)
          return <g key={i}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#eef1ee" strokeWidth="1" />
            <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#9aa79e" fontFamily="Inter">{fmtY ? fmtY(v) : Math.round(v)}</text>
          </g>
        })}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={col} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {labels.map((l, i) => <text key={i} x={xAt(i)} y={H - 8} textAnchor="middle" fontSize="11.5" fill="#9aa79e" fontFamily="Inter">{l}</text>)}
        {hover != null && <line x1={xAt(hover)} y1={padT} x2={xAt(hover)} y2={padT + ih} stroke={col} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />}
        {hover != null && <circle cx={xAt(hover)} cy={yAt(values[hover])} r="6" fill="#fff" stroke={col} strokeWidth="3" />}
      </svg>
      {hover != null && (
        <div style={{ position: 'absolute', left: Math.min(Math.max(xAt(hover), 50), w - 50), top: yAt(values[hover]) - 46, transform: 'translateX(-50%)', background: col, color: '#fff', padding: '6px 11px', borderRadius: 9, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: 'var(--sh-card)' }}>
          {markerLabel && hover === markerIndex ? markerLabel : `${values[hover]}${unit ?? ''}`}
          <div style={{ fontSize: 10.5, fontWeight: 500, opacity: 0.85 }}>{labels[hover]}</div>
        </div>
      )}
    </div>
  )
}

/* ---------- Donut ---------- */
export function Donut({ segments, size = 180, thickness = 26, centerBig, centerSub }: {
  segments: { k: string; v: number; c: string }[]
  size?: number; thickness?: number; centerBig?: string; centerSub?: string
}) {
  const W = size, t = thickness, r = (W - t) / 2, cx = W / 2, cy = W / 2
  const total = segments.reduce((s, x) => s + x.v, 0)
  const circ = 2 * Math.PI * r
  let off = 0
  return (
    <div style={{ position: 'relative', width: W, height: W }}>
      <svg width={W} height={W} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#eef1ee" strokeWidth={t} />
        {segments.map((s, i) => {
          const len = (s.v / total) * circ
          const el = <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.c} strokeWidth={t} strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-off} strokeLinecap="butt" />
          off += len; return el
        })}
      </svg>
      {centerBig && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <div>
            <div className="display" style={{ fontSize: 22, color: 'var(--head)' }}>{centerBig}</div>
            {centerSub && <div style={{ fontSize: 11.5, color: 'var(--mute)' }}>{centerSub}</div>}
          </div>
        </div>
      )}
    </div>
  )
}
