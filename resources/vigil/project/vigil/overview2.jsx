/* ============================================================
   Vigil v2 — Overview (FarmVista/Emura styled)
   ============================================================ */
const { useState: useStateO, useEffect: useEffectO, useRef: useRefO, useMemo: useMemoO } = React;

/* ---------- v2 stat card ---------- */
function StatCardV2({ label, value, suffix, total, deltaLabel, deltaDir, good, icon, iconBg, iconColor }) {
  const dcls = "delta delta-" + (deltaDir || "flat") + (good === false ? " bad" : good === true ? " good" : "");
  return (
    <div className="card stat-card">
      <div className="label">{label} <span className="info-i">i</span></div>
      <div className="icon" style={{ background: iconBg, color: iconColor }}><Icon name={icon} /></div>
      <div className="value"><CountUp to={value} />{suffix}{total != null && <small>/{total}</small>}</div>
      <div className={dcls}>
        {deltaDir === "up" && <Icon name="arrowup" size={13} />}
        {deltaDir === "down" && <Icon name="arrowdown" size={13} />}
        {deltaLabel}
      </div>
    </div>
  );
}

/* ---------- weather hero ---------- */
function WeatherHero() {
  const w = window.VIGIL.WEATHER;
  const [unit, setUnit] = useStateO("C");
  const t = unit === "C" ? w.tempC : Math.round(w.tempC * 9 / 5 + 32);
  return (
    <div className="card weather-hero">
      <div className="wx-top">
        <span className="wx-place"><Icon name="pin" size={14} /> {w.place}</span>
        <div className="miniseg">
          <button className={unit === "C" ? "on" : ""} onClick={() => setUnit("C")}>°C</button>
          <button className={unit === "F" ? "on" : ""} onClick={() => setUnit("F")}>°F</button>
        </div>
      </div>
      <div className="wx-main">
        <div className="wx-left">
          <div className="wx-day">{w.day}</div>
          <div className="wx-date">{w.date}</div>
          <div className="wx-temp">{t}<small>°{unit}</small></div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="wx-glyph">{w.glyph}</div>
          <div className="wx-cond">{w.cond}</div>
          <div className="wx-feels">Feels like {w.feels}°</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: "auto" }}>
        {[["High", w.hi + "°", "arrowup", "var(--risk-med)"], ["Low", w.lo + "°", "arrowdown", "var(--c-blue)"], ["Sunrise", "05:08", "zap", "var(--risk-med)"], ["Sunset", "21:32", "droplet", "var(--c-violet)"]].map(([k, v, ic, c], i) => (
          <div key={i} style={{ flex: 1, background: "var(--card-soft)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 13px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--mute)", fontWeight: 600 }}><span style={{ color: c, display: "grid" }}><Icon name={ic} size={13} /></span>{k}</div>
            <div className="display" style={{ fontSize: 19, color: "var(--head)", marginTop: 5 }}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- today's highlight tiles ---------- */
function HighlightTiles() {
  const hl = window.VIGIL.WEATHER.highlights;
  return (
    <div className="card chart-card">
      <div className="sec-head" style={{ marginBottom: 16 }}>
        <div><div className="sec-title">Today's Climate</div><div className="sec-sub">Live greenhouse sensor readings</div></div>
      </div>
      <div className="hl-grid">
        {hl.map((h, i) => (
          <div className="hl-tile" key={i}>
            <div className="hl-k"><Icon name={h.icon} size={15} /> {h.k}</div>
            <div className="hl-v">{h.v}<small> {h.u}</small></div>
            <div className="hl-note" style={{ color: h.tone === "med" ? "var(--risk-med)" : "var(--mute)" }}>{h.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   Overview page
   ============================================================ */
function OverviewV2({ app }) {
  const V = window.VIGIL;
  const s = V.stats;
  const [feed, setFeed] = useStateO(V.DETECTIONS);
  const incRef = useRefO(0);
  useEffectO(() => {
    const iv = setInterval(() => {
      const inc = V.INCOMING[incRef.current % V.INCOMING.length]; incRef.current++;
      setFeed((f) => [{ ...inc, id: "live" + Date.now(), ago: "just now", _fresh: true }, ...f.map((x) => ({ ...x, _fresh: false }))].slice(0, 7));
    }, 9000);
    return () => clearInterval(iv);
  }, []);
  const ranking = useMemoO(() => V.ZONES.slice().sort((a, b) => b.score - a.score).slice(0, 5), []);

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Good morning, leader 👋</div>
          <div className="page-sub">Optimise your greenhouse operations with real-time pest intelligence.</div>
        </div>
        <div className="page-head-actions">
          <span className="selector"><Icon name="history" size={14} /> This Week <Icon name="chevright" size={14} /></span>
          <button className="btn btn-primary" onClick={() => app.openComposer({})}><Icon name="plus" size={16} /> Assign task</button>
        </div>
      </div>

      {/* hero: weather + highlights */}
      <div className="ov-hero" style={{ marginBottom: 16 }}>
        <WeatherHero />
        <HighlightTiles />
      </div>

      {/* stat cards */}
      <div className="stat-row" style={{ marginBottom: 16 }}>
        <StatCardV2 label="Total Detections" value={s.detections} deltaDir="up" good={false} deltaLabel={`+${s.detectionsDelta} today`} icon="pin" iconBg="var(--risk-high-bg)" iconColor="var(--risk-high)" />
        <StatCardV2 label="Active Hotspots" value={s.hotspots} deltaDir="up" good={false} deltaLabel={`+${s.hotspotsDelta} overnight`} icon="flame" iconBg="var(--risk-med-bg)" iconColor="var(--risk-med)" />
        <StatCardV2 label="Tasks Pending" value={s.tasksPending} deltaDir="flat" deltaLabel={`${s.tasksUrgent} urgent`} icon="clipboard" iconBg="var(--primary-soft)" iconColor="var(--primary-700)" />
        <StatCardV2 label="Rows Scouted" value={s.scouted} total={s.scoutedTotal} deltaDir="up" good deltaLabel="84% of greenhouse" icon="rows" iconBg="#e8f1fb" iconColor="#0ea5e9" />
      </div>

      {/* gauge + detections trend + health */}
      <div className="row-3-hero" style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card chart-card">
          <div className="sec-head"><div><div className="sec-title">Greenhouse Health</div><div className="sec-sub">{V.HEALTH.sub}</div></div></div>
          <div style={{ display: "grid", placeItems: "center", marginTop: 8 }}>
            <RadialFanGauge value={V.HEALTH.score} max={100} mode="value" size={250} centerBig={V.HEALTH.score + "%"} centerSub="Health score" />
          </div>
          <div className="legend-row" style={{ justifyContent: "center", marginTop: 4 }}>
            {V.HEALTH.legend.map((l, i) => <span className="lg" key={i}><span className="sw" style={{ background: l.c }}></span>{l.k} <span className="v">{l.v}</span></span>)}
          </div>
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Detection Trend</div><div className="sec-sub">Monthly detections · 142 total this season</div></div>
            <span className="selector">2026 <Icon name="chevright" size={14} /></span>
          </div>
          <AreaLineChart values={V.DETECT_SERIES.values} labels={V.DETECT_SERIES.months} color="#16a34a" height={232} markerIndex={V.DETECT_SERIES.markerIndex} markerLabel={V.DETECT_SERIES.markerLabel} />
        </div>

        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 10 }}><div><div className="sec-title">Detection Mix</div><div className="sec-sub">By pest type · season to date</div></div></div>
          <div className="donut-wrap" style={{ justifyContent: "center" }}>
            <Donut size={158} thickness={24} centerBig={String(V.stats.detections)} centerSub="total"
              segments={V.DETECTION_MIX.map((m) => ({ k: m.k, v: m.count, c: m.c }))} />
          </div>
          <div className="legend-row" style={{ flexDirection: "column", gap: 8, marginTop: 14 }}>
            {V.DETECTION_MIX.map((m) => (
              <span className="lg" key={m.k} style={{ justifyContent: "space-between", width: "100%" }}><span style={{ display: "flex", alignItems: "center", gap: 7 }}><span className="sw" style={{ background: m.c }}></span>{m.k}</span><span className="v">{m.count} · {m.pct}%</span></span>
            ))}
          </div>
        </div>
      </div>

      {/* map + AI assistant */}
      <div className="row-60-40" style={{ marginBottom: 16 }}>
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div><div className="sec-title">Floor Plan Heatmap</div><div className="sec-sub">Live risk across all 42 rows · click a zone</div></div>
            <span className="link-arrow" onClick={() => app.navigate("floorplan")}>Full floor plan <Icon name="arrowright" size={14} /></span>
          </div>
          <FloorPlanMap height={392} onZone={app.openZone} />
        </div>
        <AIAssistant app={app} compact />
      </div>

      {/* ranking + live feed */}
      <div className="row-60-40">
        <div className="card">
          <div className="sec-head" style={{ padding: "18px 20px 14px" }}>
            <div className="sec-title">Risk Ranking</div>
            <span className="link-arrow" onClick={() => app.navigate("floorplan")}>Floor plan <Icon name="arrowright" size={14} /></span>
          </div>
          <table className="tbl">
            <thead><tr><th style={{ width: 44 }}>#</th><th>Zone</th><th>Risk</th><th>Top pest</th><th>Trend</th><th style={{ textAlign: "right" }}>Action</th></tr></thead>
            <tbody>
              {ranking.map((z, i) => (
                <tr key={z.id} className="clickable" onClick={() => app.openZone(z.num)}>
                  <td><span className="rank-badge">{i + 1}</span></td>
                  <td style={{ fontWeight: 600 }}>{z.label}</td>
                  <td><ScoreBadge score={z.score} /></td>
                  <td style={{ fontStyle: "italic" }}>{z.topName}</td>
                  <td><Trend value={z.trend} /></td>
                  <td style={{ textAlign: "right" }}>
                    <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); app.openComposer({ zone: z.num, pest: z.top }); }}>{z.band === "low" ? "View" : "Assign"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card" style={{ padding: 18, display: "flex", flexDirection: "column" }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div className="sec-title" style={{ display: "flex", alignItems: "center", gap: 9 }}>Live Detections <span className="badge-live"><span className="dot"></span>3 active</span></div>
          </div>
          <div className="feed" style={{ maxHeight: 360 }}>
            {feed.map((d) => <FeedItem key={d.id} d={d} fresh={d._fresh} onClick={() => app.openZone(d.zone)} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { OverviewV2, StatCardV2, WeatherHero, HighlightTiles });
