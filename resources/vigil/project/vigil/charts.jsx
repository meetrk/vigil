/* ============================================================
   Vigil v2 — chart kit (SVG/canvas) → window
   ============================================================ */
const { useState: useStateC, useEffect: useEffectC, useRef: useRefC, useMemo: useMemoC } = React;

/* ---------- helpers ---------- */
function polar(cx, cy, r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function lerpColor(c1, c2, t) {
  const h = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = h(c1), b = h(c2);
  const m = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
}
function rampColor(stops, t) {
  t = Math.max(0, Math.min(1, t));
  const seg = 1 / (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t / seg));
  return lerpColor(stops[i], stops[i + 1], (t - i * seg) / seg);
}

/* ============================================================
   Radial fan gauge (Emura / FarmVista "Production Overview")
   ============================================================ */
function RadialFanGauge({ value, max, bars, mode, size, centerBig, centerSub, stops, trackArc }) {
  const N = bars || 44;
  const W = size || 260, H = W * 0.62;
  const cx = W / 2, cy = H - 6;
  const rOut = W / 2 - 6, rIn = rOut - W * 0.13;
  const arc = trackArc || 180;
  const startA = -arc / 2, endA = arc / 2; // centered at top
  const filled = Math.round((value / max) * N);
  const palette = stops || ["#0ea5e9", "#8b5cf6", "#22c55e"];
  const lines = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const deg = startA + (endA - startA) * t;
    const [x1, y1] = polar(cx, cy, rIn, deg);
    const [x2, y2] = polar(cx, cy, rOut, deg);
    let color;
    if (mode === "value") color = i < filled ? rampColor(["#86efac", "#22c55e", "#15803d"], t) : "#e8ede9";
    else color = rampColor(palette, t);
    lines.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={Math.max(3, W * 0.018)} strokeLinecap="round" />);
  }
  // knob at value tip (value mode)
  let knob = null;
  if (mode === "value") {
    const deg = startA + (endA - startA) * (value / max);
    const [kx, ky] = polar(cx, cy, (rIn + rOut) / 2, deg);
    knob = <circle cx={kx} cy={ky} r={W * 0.032} fill="#fff" stroke="#15803d" strokeWidth="3" />;
  }
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <svg width={W} height={H}>{lines}{knob}</svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: H * 0.12, textAlign: "center" }}>
        <div className="display" style={{ fontSize: W * 0.17, color: "var(--head)", lineHeight: 1 }}>{centerBig}</div>
        {centerSub && <div style={{ fontSize: 12.5, color: "var(--mute)", marginTop: 4 }}>{centerSub}</div>}
      </div>
    </div>
  );
}

/* ============================================================
   Area line chart with hover marker
   ============================================================ */
function AreaLineChart({ values, labels, color, height, yMax, yMin, unit, markerIndex, markerLabel, fmtY }) {
  const ref = useRefC();
  const [w, setW] = useStateC(640);
  const [hover, setHover] = useStateC(markerIndex != null ? markerIndex : null);
  useEffectC(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const H = height || 260;
  const col = color || "#16a34a";
  const padL = 40, padR = 14, padT = 18, padB = 30;
  const max = yMax != null ? yMax : Math.ceil(Math.max(...values) * 1.15 / 50) * 50;
  const min = yMin != null ? yMin : 0;
  const iw = w - padL - padR, ih = H - padT - padB;
  const xAt = (i) => padL + (i / (values.length - 1)) * iw;
  const yAt = (v) => padT + ih - ((v - min) / (max - min)) * ih;
  const pts = values.map((v, i) => [xAt(i), yAt(v)]);
  // smooth path (catmull-rom → bezier)
  function smooth(p) {
    if (p.length < 2) return "";
    let d = `M ${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  const line = smooth(pts);
  const area = line + ` L ${xAt(values.length - 1)} ${padT + ih} L ${padL} ${padT + ih} Z`;
  const yTicks = 4;
  const gid = "ag" + col.replace(/[^a-z0-9]/gi, "");
  function onMove(e) {
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    let best = 0, bd = 1e9;
    for (let i = 0; i < values.length; i++) { const d = Math.abs(xAt(i) - x); if (d < bd) { bd = d; best = i; } }
    setHover(best);
  }
  return (
    <div ref={ref} style={{ width: "100%", position: "relative" }} onMouseMove={onMove} onMouseLeave={() => setHover(markerIndex != null ? markerIndex : null)}>
      <svg width={w} height={H} style={{ display: "block" }}>
        <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={col} stopOpacity="0.22" /><stop offset="100%" stopColor={col} stopOpacity="0" />
        </linearGradient></defs>
        {Array.from({ length: yTicks + 1 }).map((_, i) => {
          const v = min + (max - min) * (i / yTicks); const y = yAt(v);
          return <g key={i}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#eef1ee" strokeWidth="1" />
            <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#9aa79e" fontFamily="Inter">{fmtY ? fmtY(v) : Math.round(v)}</text>
          </g>;
        })}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={col} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {labels.map((l, i) => <text key={i} x={xAt(i)} y={H - 8} textAnchor="middle" fontSize="11.5" fill="#9aa79e" fontFamily="Inter">{l}</text>)}
        {hover != null && <line x1={xAt(hover)} y1={padT} x2={xAt(hover)} y2={padT + ih} stroke={col} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />}
        {hover != null && <circle cx={xAt(hover)} cy={yAt(values[hover])} r="6" fill="#fff" stroke={col} strokeWidth="3" />}
      </svg>
      {hover != null && (
        <div style={{ position: "absolute", left: Math.min(Math.max(xAt(hover), 50), w - 50), top: yAt(values[hover]) - 46, transform: "translateX(-50%)", background: col, color: "#fff", padding: "6px 11px", borderRadius: 9, fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", pointerEvents: "none", boxShadow: "var(--sh-card)" }}>
          {markerLabel && hover === markerIndex ? markerLabel : `${values[hover]}${unit || ""}`}
          <div style={{ fontSize: 10.5, fontWeight: 500, opacity: .85 }}>{labels[hover]}</div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Donut
   ============================================================ */
function Donut({ segments, size, thickness, centerBig, centerSub }) {
  const W = size || 180, t = thickness || 26, r = (W - t) / 2, cx = W / 2, cy = W / 2;
  const total = segments.reduce((s, x) => s + x.v, 0);
  const circ = 2 * Math.PI * r;
  let off = 0;
  return (
    <div style={{ position: "relative", width: W, height: W }}>
      <svg width={W} height={W} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#eef1ee" strokeWidth={t} />
        {segments.map((s, i) => {
          const len = (s.v / total) * circ;
          const el = <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.c} strokeWidth={t}
            strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-off} strokeLinecap="butt" />;
          off += len; return el;
        })}
      </svg>
      {centerBig && <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
        <div><div className="display" style={{ fontSize: 22, color: "var(--head)" }}>{centerBig}</div>{centerSub && <div style={{ fontSize: 11.5, color: "var(--mute)" }}>{centerSub}</div>}</div>
      </div>}
    </div>
  );
}

/* ============================================================
   Gauge meter (FarmVista Field Metrics — thick split half-arc)
   ============================================================ */
function GaugeMeter({ segments, size, centerLines }) {
  const W = size || 280, H = W * 0.62;
  const cx = W / 2, cy = H - 4, rOut = W / 2 - 6, t = W * 0.11, r = rOut - t / 2;
  const total = segments.reduce((s, x) => s + x.w, 0);
  let acc = -90;
  const arcs = segments.map((s, i) => {
    const sweep = (s.w / total) * 180;
    const a0 = acc, a1 = acc + sweep; acc = a1;
    const [x0, y0] = polar(cx, cy, r, a0 + 90 + (-90));
    // compute using standard: angle measured from left (-90deg at left going to +90 at right) -> map
    const ang0 = (a0) * Math.PI / 180, ang1 = (a1) * Math.PI / 180;
    const sx = cx + r * Math.cos(ang0), sy = cy + r * Math.sin(ang0);
    const ex = cx + r * Math.cos(ang1), ey = cy + r * Math.sin(ang1);
    const large = sweep > 180 ? 1 : 0;
    return <path key={i} d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey}`} fill="none" stroke={s.c} strokeWidth={t} strokeLinecap="round" />;
  });
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <svg width={W} height={H}>{arcs}</svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: H * 0.28, textAlign: "center", gap: 3 }}>
        {(centerLines || []).map((l, i) => <div key={i} style={{ fontSize: 13, color: "var(--body)" }}><b style={{ color: "var(--head)" }}>{l.k}</b> {l.v}</div>)}
      </div>
    </div>
  );
}

/* For GaugeMeter we want left-to-right half (180° at left → 0° at right, top half).
   Recompute with angles in the upper semicircle: start 180° → 360°. */
function GaugeMeter2({ segments, size, centerLines }) {
  const W = size || 280, H = W * 0.60;
  const cx = W / 2, cy = H - 2, rOut = W / 2 - 8, t = W * 0.10, r = rOut - t / 2;
  const total = segments.reduce((s, x) => s + x.w, 0);
  let acc = 180;
  const arcs = segments.map((s, i) => {
    const sweep = (s.w / total) * 180;
    const a0 = acc, a1 = acc + sweep; acc = a1;
    const rad = (d) => d * Math.PI / 180;
    const sx = cx + r * Math.cos(rad(a0)), sy = cy + r * Math.sin(rad(a0));
    const ex = cx + r * Math.cos(rad(a1)), ey = cy + r * Math.sin(rad(a1));
    return <path key={i} d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={s.c} strokeWidth={t} strokeLinecap="round" />;
  });
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <svg width={W} height={H}>{arcs}</svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: H * 0.06, textAlign: "center", gap: 4 }}>
        {(centerLines || []).map((l, i) => <div key={i} style={{ fontSize: 13.5, color: "var(--body)" }}><b style={{ color: "var(--head)", fontWeight: 700 }}>{l.k}</b> · {l.v}</div>)}
      </div>
    </div>
  );
}

/* ============================================================
   Diverging bar strip (fertilizer intensity)
   ============================================================ */
function DivergingBars({ count, fill, height, stops }) {
  const n = count || 46;
  const ramp = stops || ["#ef4444", "#f59e0b", "#eab308", "#22c55e", "#16a34a"];
  const active = Math.round((fill / 100) * n);
  return (
    <div className="dbars" style={{ height: height || 70 }}>
      {Array.from({ length: n }).map((_, i) => {
        const t = i / (n - 1);
        const on = i < active;
        const h = 32 + Math.abs(Math.sin(i * 0.5)) * 22 + t * 14;
        return <i key={i} style={{ height: h + "%", background: on ? rampColor(ramp, t) : "#e8ede9" }} />;
      })}
    </div>
  );
}

/* ---------- mini sparkline ---------- */
function Sparkline({ values, color, width, height }) {
  const W = width || 120, H = height || 36, col = color || "#16a34a";
  const max = Math.max(...values), min = Math.min(...values);
  const xAt = (i) => (i / (values.length - 1)) * W;
  const yAt = (v) => H - 3 - ((v - min) / (max - min || 1)) * (H - 6);
  let d = `M ${xAt(0)} ${yAt(values[0])}`;
  values.forEach((v, i) => { if (i) d += ` L ${xAt(i)} ${yAt(v)}`; });
  const gid = "sp" + col.replace(/[^a-z0-9]/gi, "");
  return <svg width={W} height={H}>
    <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col} stopOpacity="0.25" /><stop offset="100%" stopColor={col} stopOpacity="0" /></linearGradient></defs>
    <path d={`${d} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${gid})`} />
    <path d={d} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

Object.assign(window, { RadialFanGauge, AreaLineChart, Donut, GaugeMeter: GaugeMeter2, DivergingBars, Sparkline, rampColor });
