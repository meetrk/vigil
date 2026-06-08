'use client'

import { useRef, useState, useEffect, useLayoutEffect, useMemo } from 'react'
import { Icon } from './Icons'

const SPREAD_STOPS: [number, [number, number, number]][] = [
  [0.00, [228, 240, 213]],
  [0.16, [240, 232, 180]],
  [0.30, [252, 211, 128]],
  [0.45, [252, 174,  79]],
  [0.60, [244, 132,  47]],
  [0.74, [225,  88,  31]],
  [0.88, [196,  40,  40]],
  [1.00, [150,  20,  20]],
]

function spreadRamp(l: number): string {
  l = Math.max(0, Math.min(1, l))
  for (let i = 1; i < SPREAD_STOPS.length; i++) {
    const [a, ca] = SPREAD_STOPS[i - 1]
    const [b, cb] = SPREAD_STOPS[i]
    if (l <= b) {
      const t = (l - a) / (b - a || 1)
      const c = ca.map((v, k) => Math.round(v + (cb[k] - v) * t))
      return `rgb(${c[0]},${c[1]},${c[2]})`
    }
  }
  return 'rgb(150,20,20)'
}

function genNoise(rows: number, cols: number, seed: number): number[][] {
  let s = seed * 9973 + 7
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff }
  let g: number[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => rnd()))
  for (let pass = 0; pass < 2; pass++) {
    const n = g.map((row) => row.slice())
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let sum = 0, cnt = 0
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const rr = r + dr, cc = c + dc
            if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) { sum += g[rr][cc]; cnt++ }
          }
        }
        n[r][c] = sum / cnt
      }
    }
    g = n
  }
  return g
}

const SPREAD_ROWS = 18
const SPREAD_COLS = 37
const SPREAD_EPI = [
  { col: 6,  row: 4,  start: 0, rate: 0.92, peak: 8 },
  { col: 18, row: 9,  start: 2, rate: 1.02, peak: 10 },
  { col: 31, row: 14, start: 7, rate: 0.86, peak: 9 },
  { col: 3,  row: 11, start: 1, rate: 0.74, peak: 7 },
]

export function SpreadSim() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const trackRef  = useRef<HTMLDivElement>(null)

  const noise  = useMemo(() => genNoise(SPREAD_ROWS, SPREAD_COLS, 1), [])
  const rnoise = useMemo(() => genNoise(SPREAD_ROWS, SPREAD_COLS, 5), [])

  const [w, setW]           = useState(0)
  const [day, setDay]       = useState(8)
  const [playing, setPlaying] = useState(false)
  const [scale, setScale]   = useState(1)
  const [showGrid, setShowGrid] = useState(true)
  const [risk, setRisk]     = useState(0)

  function levelAt(c: number, r: number, D: number): number {
    let blob = 0
    for (const e of SPREAD_EPI) {
      const age = D - e.start
      if (age <= 0) continue
      const rad = age * e.rate * (0.6 + rnoise[r][c] * 0.8)
      if (rad <= 0) continue
      const d = Math.sqrt((c - e.col) ** 2 + (r - e.row) ** 2)
      if (d < rad) {
        const ceil = Math.min(1, age / e.peak)
        const v = (1 - d / rad) * ceil
        if (v > blob) blob = v
      }
    }
    const baseline = noise[r][c] * 0.13
    return Math.max(0, Math.min(1, blob > 0.04 ? blob + baseline * 0.35 : baseline))
  }

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    const iv = setInterval(() => {
      setDay((d) => {
        if (d >= 30) { setPlaying(false); return 30 }
        return Math.round((d + 0.5) * 2) / 2
      })
    }, 55)
    return () => clearInterval(iv)
  }, [playing])

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const gutterL = 42, gutterT = 28
    const cell = Math.max(7, ((w - gutterL) / SPREAD_COLS)) * scale
    const cw = gutterL + SPREAD_COLS * cell
    const ch = gutterT + SPREAD_ROWS * cell
    const dpr = window.devicePixelRatio || 1
    cv.width = cw * dpr; cv.height = ch * dpr
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px'
    const ctx = cv.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, cw, ch)
    let atRisk = 0
    for (let r = 0; r < SPREAD_ROWS; r++) {
      for (let c = 0; c < SPREAD_COLS; c++) {
        const lvl = levelAt(c, r, day)
        if (lvl > 0.30) atRisk++
        ctx.fillStyle = spreadRamp(lvl)
        ctx.fillRect(gutterL + c * cell + 0.6, gutterT + r * cell + 0.6, cell - 1.2, cell - 1.2)
      }
    }
    if (showGrid) {
      ctx.strokeStyle = 'rgba(20,51,0,0.07)'; ctx.lineWidth = 1
      for (let r = 0; r <= SPREAD_ROWS; r++) {
        const y = gutterT + r * cell
        ctx.beginPath(); ctx.moveTo(gutterL, Math.round(y) + 0.5); ctx.lineTo(cw, Math.round(y) + 0.5); ctx.stroke()
      }
    }
    ctx.fillStyle = '#5a6b5c'
    ctx.font = '600 10px Inter, sans-serif'
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'
    for (let r = 0; r < SPREAD_ROWS; r++) {
      ctx.fillText('R' + String(r + 1).padStart(2, '0'), 5, gutterT + r * cell + cell / 2)
    }
    ctx.fillStyle = '#9aa89b'
    ctx.font = '700 13px Manrope, sans-serif'
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'
    for (let c = 0; c <= SPREAD_COLS; c += 6) {
      ctx.fillText(String(c), gutterL + c * cell, 19)
    }
    setRisk(atRisk)
  }, [day, w, scale, showGrid])

  function seek(e: React.MouseEvent) {
    const r = trackRef.current!.getBoundingClientRect()
    const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    setDay(Math.round(p * 30))
    setPlaying(false)
  }

  const dayInt = Math.round(day)
  const ticks  = [0, 7, 14, 21, 29]

  return (
    <div className="card spread-card">
      <div className="spread-head">
        <div>
          <div className="eyebrow">Greenhouse A — Spatial Spread</div>
          <div className="sec-sub" style={{ marginTop: 3 }}>
            Per-cell outbreak diffusion · projected from current detections
          </div>
        </div>
        <div className="spread-tools">
          <button className="tb-icon-btn" title="Zoom in"  onClick={() => setScale((s) => Math.min(2, s + 0.25))}>
            <Icon name="search" size={17} /><span className="zsign">+</span>
          </button>
          <button className="tb-icon-btn" title="Zoom out" onClick={() => setScale((s) => Math.max(0.8, s - 0.25))}>
            <Icon name="search" size={17} /><span className="zsign">−</span>
          </button>
          <button
            className={'tb-icon-btn' + (showGrid ? ' on' : '')}
            title="Toggle grid"
            onClick={() => setShowGrid((g) => !g)}
          >
            <Icon name="floorplan" size={17} />
          </button>
        </div>
      </div>

      <div className="spread-stage">
        <div className="spread-scroll" ref={scrollRef}>
          <canvas ref={canvasRef} />
        </div>
        <div className="spread-legend">
          <span className="lgc"><span className="sw" style={{ background: '#e4f0d5' }} />Healthy</span>
          <span className="lgc"><span className="sw" style={{ background: '#fcae4f' }} />Watch</span>
          <span className="lgc"><span className="sw" style={{ background: '#c42828' }} />Critical</span>
        </div>
        <div className="spread-risk-pill">{risk.toLocaleString()} cells at risk</div>
      </div>

      <div className="spread-scrubber">
        <button className="play-btn" onClick={() => setPlaying((p) => !p)}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <div className="spread-track-wrap">
          <div className="spread-meta">
            <span style={{ fontWeight: 600, color: 'var(--body)' }}>
              Time Traveler · 30-Day Spread Simulation
            </span>
            <span className="display" style={{ fontWeight: 800, fontSize: 17 }}>Day {dayInt}</span>
          </div>
          <div className="scrub-track" ref={trackRef} onClick={seek} style={{ marginTop: 10 }}>
            <div className="scrub-fill" style={{ width: (day / 30 * 100) + '%' }} />
            <div className="scrub-knob" style={{ left: (day / 30 * 100) + '%' }} />
          </div>
          <div className="spread-ticks">
            {ticks.map((t) => (
              <span key={t} style={{ left: (t / 30 * 100) + '%' }}>Day {t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
