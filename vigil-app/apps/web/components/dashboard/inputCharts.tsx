'use client'

function rampColor(stops: string[], t: number): string {
  t = Math.max(0, Math.min(1, t))
  const seg = 1 / (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(t / seg))
  const h = (c: string) => [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]
  const a = h(stops[i]), b = h(stops[i+1])
  const tt = (t - i * seg) / seg
  return `rgb(${a.map((v,j) => Math.round(v+(b[j]-v)*tt)).join(',')})`
}

/* ---------- GaugeMeter (half-arc, left→right) ---------- */
interface GaugeSegment { w: number; c: string }
interface CenterLine { k: string; v: string }

export function GaugeMeter({ segments, size = 280, centerLines }: {
  segments: GaugeSegment[]; size?: number; centerLines?: CenterLine[]
}) {
  const W = size, H = W * 0.60
  const cx = W / 2, cy = H - 2
  const rOut = W / 2 - 8, t = W * 0.10, r = rOut - t / 2
  const total = segments.reduce((s, x) => s + x.w, 0)
  let acc = 180
  const arcs = segments.map((s, i) => {
    const sweep = (s.w / total) * 180
    const a0 = acc, a1 = acc + sweep; acc = a1
    const rad = (d: number) => d * Math.PI / 180
    const sx = cx + r * Math.cos(rad(a0)), sy = cy + r * Math.sin(rad(a0))
    const ex = cx + r * Math.cos(rad(a1)), ey = cy + r * Math.sin(rad(a1))
    return <path key={i} d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={s.c} strokeWidth={t} strokeLinecap="round" />
  })
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <svg width={W} height={H}>{arcs}</svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: H * 0.06, textAlign: 'center', gap: 4 }}>
        {(centerLines ?? []).map((l, i) => (
          <div key={i} style={{ fontSize: 13.5, color: 'var(--body)' }}><b style={{ color: 'var(--head)', fontWeight: 700 }}>{l.k}</b> · {l.v}</div>
        ))}
      </div>
    </div>
  )
}

/* ---------- DivergingBars ---------- */
export function DivergingBars({ count = 46, fill, height = 70, stops }: {
  count?: number; fill: number; height?: number; stops?: string[]
}) {
  const ramp = stops ?? ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#16a34a']
  const active = Math.round((fill / 100) * count)
  return (
    <div className="dbars" style={{ height }}>
      {Array.from({ length: count }).map((_, i) => {
        const t = i / (count - 1)
        const on = i < active
        const h = 32 + Math.abs(Math.sin(i * 0.5)) * 22 + t * 14
        return <i key={i} style={{ height: h + '%', background: on ? rampColor(ramp, t) : '#e8ede9' }} />
      })}
    </div>
  )
}
