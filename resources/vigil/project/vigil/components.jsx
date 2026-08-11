/* ============================================================
   Vigil — icons + shared components → window
   ============================================================ */
const { useState, useEffect, useRef, useContext, createContext, useMemo, useCallback } = React;

/* ---------- Icons (stroke line set) ---------- */
function Icon({ name, size }) {
  const s = size || 20;
  const P = { width: s, height: s, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>,
    floorplan: <><path d="M3 3h18v18H3z"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18" opacity=".5"/></>,
    forecast: <><path d="M3 17l5-5 4 4 8-8"/><path d="M21 8v5h-5"/></>,
    campaigns: <><path d="M14 4l6 6"/><path d="M5 21l4-1 9.5-9.5a2.1 2.1 0 0 0-3-3L6 17l-1 4z"/><path d="M8 8l-3.5-1L3 4"/></>,
    history: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 6.8 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 4 13.9H3.9a2 2 0 0 1 0-4H4a1.6 1.6 0 0 0 1.5-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 11 4V3.9a2 2 0 0 1 4 0V4a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 20 11h.1a2 2 0 0 1 0 4H20a1.6 1.6 0 0 0-1.5 1z"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></>,
    close: <><path d="M18 6L6 18M6 6l12 12"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    chevright: <><path d="M9 18l6-6-6-6"/></>,
    check: <><path d="M20 6L9 17l-5-5"/></>,
    arrowup: <><path d="M12 19V5M5 12l7-7 7 7"/></>,
    arrowdown: <><path d="M12 5v14M5 12l7 7 7-7"/></>,
    arrowright: <><path d="M5 12h14M12 5l7 7-7 7"/></>,
    arrowflat: <><path d="M5 12h14"/></>,
    leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8a7 7 0 0 1-7 7h-3z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/></>,
    shield: <><path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></>,
    signout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></>,
    pin: <><path d="M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></>,
    flame: <><path d="M12 2s4 4 4 8a4 4 0 0 1-8 0c0-1 .4-2 1-3-.5 3 1 4 1 4s-.5-4 2-9z"/><path d="M12 22a6 6 0 0 0 6-6c0-2-1-4-2-5"/></>,
    clipboard: <><rect x="8" y="3" width="8" height="4" rx="1"/><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/></>,
    rows: <><path d="M3 5h18M3 12h18M3 19h18"/></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></>,
    play: <><path d="M6 4l14 8-14 8z"/></>,
    pause: <><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></>,
    mic: <><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/></>,
    spray: <><path d="M9 3h4v4H9z"/><path d="M9 7v14h4V7"/><path d="M15 4h2M15 7h3M17 10h2"/></>,
    droplet: <><path d="M12 2.7l5.5 6.6a7 7 0 1 1-11 0z"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    users: <><circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M17 5a3.5 3.5 0 0 1 0 7M22 21c0-3-1.5-5-4-5.7"/></>,
    home: <><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></>,
    building: <><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/></>,
    sliders: <><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></>,
    zap: <><path d="M13 2L3 14h7l-1 8 10-12h-7z"/></>,
    sparkle: <><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></>,
    flask: <><path d="M9 3h6M10 3v6l-4.5 8A2.5 2.5 0 0 0 7.8 21h8.4a2.5 2.5 0 0 0 2.3-4L14 9V3"/><path d="M8 15h8"/></>,
    coin: <><circle cx="12" cy="12" r="9"/><path d="M15 9.5a3 3 0 0 0-3-1.5c-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 1 3 2-1.3 2-3 2a3 3 0 0 1-3-1.5"/><path d="M12 6.5v11"/></>,
    shield2: <><path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></>,
    scale: <><path d="M12 3v18M7 7l-4 7a4 4 0 0 0 8 0L7 7zM17 7l-4 7a4 4 0 0 0 8 0l-4-7zM5 7h14"/></>,
  };
  return <svg {...P}>{paths[name] || null}</svg>;
}

/* ---------- Risk pill ---------- */
function RiskPill({ band, children, dot }) {
  const cls = "pill pill-" + band;
  const label = children || (band === "high" ? "HIGH" : band === "med" ? "MED" : "LOW");
  return <span className={cls}>{dot && <span className="pdot"></span>}{label}</span>;
}

/* ---------- Score badge with mini bar ---------- */
function ScoreBadge({ score }) {
  const band = window.VIGIL.riskBand(score);
  const color = window.VIGIL.riskColor(band);
  return (
    <span className="score">
      <span className="num" style={{ color }}>{score}</span>
      <span className="bar"><i style={{ width: score + "%", background: color }}></i></span>
    </span>
  );
}

/* ---------- Trend indicator ---------- */
function Trend({ value }) {
  if (value > 0) return <span className="delta delta-up"><Icon name="arrowup" size={13}/>+{value}%</span>;
  if (value < 0) return <span className="delta delta-down"><Icon name="arrowdown" size={13}/>{value}%</span>;
  return <span className="delta delta-flat"><Icon name="arrowflat" size={13}/>0%</span>;
}

/* ---------- Count-up number ---------- */
function CountUp({ to, dur }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, start, done = false;
    const d = dur || 700;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / d);
      const e = 1 - Math.pow(1 - p, 3);
      setV(Math.round(to * e));
      if (p < 1 && !done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // guaranteed final value even if rAF is throttled (backgrounded tab)
    const safety = setTimeout(() => { done = true; setV(to); }, d + 80);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); done = true; };
  }, [to]);
  return <>{v}</>;
}

/* ---------- Stat card ---------- */
function StatCard({ label, value, suffix, total, delta, deltaLabel, deltaDir, icon, iconBg, iconColor }) {
  return (
    <div className="card stat-card">
      <div className="label">{label}</div>
      <div className="icon" style={{ background: iconBg, color: iconColor }}><Icon name={icon} /></div>
      <div className="value">
        <CountUp to={value} />{suffix}{total != null && <small>/{total}</small>}
      </div>
      <div className={"delta delta-" + (deltaDir || "flat")}>
        {deltaDir === "up" && <Icon name="arrowup" size={13} />}
        {deltaDir === "down" && <Icon name="arrowdown" size={13} />}
        {deltaLabel}
      </div>
    </div>
  );
}

/* ---------- Floor plan map ---------- */
function FloorPlanMap({ height, selected, onZone, fillMode, projDay }) {
  const V = window.VIGIL;
  const [tip, setTip] = useState(null);
  const zones = V.ZONES;
  return (
    <div className="map-wrap" style={{ height: height || 420 }}>
      <div className="map-grid-bg"></div>
      {zones.map((z) => {
        let band = z.band;
        if (fillMode === "forecast") {
          // interpolate projected severity for the zone's top species
          const sp = V.SPECIES[z.top];
          const N0 = (z.score / 100) * sp.K * 1.05;
          const n = V.projN(N0, sp.K, sp.r, projDay || 0);
          const ratio = n / sp.K;
          band = ratio >= 0.8 ? "high" : ratio >= 0.45 ? "med" : "low";
        }
        const fill = V.mapFill(band);
        return (
          <div key={z.id} className={"map-zone" + (selected === z.num ? " sel" : "")}
            style={{ left: z.x + "%", top: z.y + "%", width: z.w + "%", height: z.h + "%", background: fill,
              borderColor: band === "low" ? "rgba(159,232,112,0.55)" : "var(--map-outline)" }}
            onClick={() => onZone && onZone(z.num)}
            onMouseEnter={(e) => { const el = e.currentTarget; setTip({ z, cx: el.offsetLeft + el.offsetWidth / 2, top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight }); }}
            onMouseLeave={() => setTip(null)}>
            <span className="zlabel">{z.num}</span>
          </div>
        );
      })}
      {tip && (() => {
        const flip = tip.top < 96; // near top: show tooltip below the zone instead
        return (
          <div className="map-tooltip" style={{ left: tip.cx, top: flip ? tip.bottom : tip.top,
            transform: flip ? "translate(-50%, 10px)" : "translate(-50%, calc(-100% - 10px))" }}>
            <div className="t-zone">{tip.z.label}</div>
            <div className="t-row"><span>Top pest</span><span style={{ fontStyle: "italic" }}>{tip.z.topName}</span></div>
            <div className="t-row"><span>Risk</span><span style={{ fontWeight: 700, color: V.riskColor(tip.z.band) }}>{tip.z.score}/100</span></div>
          </div>
        );
      })()}
      <div className="map-legend">
        <span className="lg"><span className="sw" style={{ background: "#ff5c5c" }}></span>Critical</span>
        <span className="lg"><span className="sw" style={{ background: "#ffb23e" }}></span>Watch</span>
        <span className="lg"><span className="sw" style={{ background: "#1e3a20", border: "1px solid rgba(159,232,112,0.5)" }}></span>Clear</span>
      </div>
    </div>
  );
}

/* ---------- Detection feed item ---------- */
function FeedItem({ d, fresh, onClick }) {
  const w = window.VIGIL.workerById(d.worker);
  return (
    <div className={"feed-item" + (fresh ? " fresh" : "")} onClick={onClick}>
      <div className="feed-top">
        <RiskPill band={d.sev} dot />
        <span className="feed-species">{d.species}</span>
      </div>
      <div className="feed-meta">
        <span>Row {d.zone}</span><span className="sep"></span>
        <span>{d.dist}</span><span className="sep"></span>
        <span>Plant {d.plant}</span>
      </div>
      <div className="feed-worker">
        <span className="mini-avatar">{w.initials}</span>
        <span style={{ fontWeight: 600 }}>{w.name}</span>
        <span className="sep"></span>
        <span style={{ color: "var(--mute)" }}>{d.ago}</span>
      </div>
    </div>
  );
}

/* ---------- generic right slide panel ---------- */
function SlidePanel({ children, onClose }) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  return (
    <>
      <div className="panel-scrim" onClick={onClose}></div>
      <div className="panel">{children}</div>
    </>
  );
}

Object.assign(window, {
  Icon, RiskPill, ScoreBadge, Trend, CountUp, StatCard, FloorPlanMap, FeedItem, SlidePanel,
});
