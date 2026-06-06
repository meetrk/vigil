/* ============================================================
   Vigil — pages: Overview, Floor Plan, Forecast
   ============================================================ */

/* ---------- Zone Detail panel ---------- */
function ZoneDetailPanel({ num, onClose, onAssign }) {
  const V = window.VIGIL;
  const z = V.zoneByNum(num);
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 60); return () => clearTimeout(t); }, [num]);
  if (!z) return null;
  const color = V.riskColor(z.band);
  // build a 30-day scatter of risk dots
  const dots = useMemo(() => {
    const arr = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 100;
      const base = z.score - 30 + (i / n) * 30;
      const jitter = ((i * 53) % 40) - 20;
      const sc = Math.max(8, Math.min(98, base + jitter));
      arr.push({ x, y: sc, band: V.riskBand(sc) });
    }
    return arr;
  }, [num]);

  return (
    <SlidePanel onClose={onClose}>
      <div className="panel-head">
        <button className="panel-close" onClick={onClose}><Icon name="close" /></button>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, letterSpacing: "-0.02em" }}>{z.label}</div>
          <div style={{ fontSize: 12.5, color: "var(--mute)", marginTop: 3 }} className="mono">{z.tag} · {z.section}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--mute)", fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>Risk score</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 28, color, lineHeight: 1.1 }}>{z.score}<span style={{ fontSize: 15, color: "var(--mute)" }}>/100</span></div>
            </div>
            <div style={{ paddingLeft: 14, borderLeft: "1px solid var(--border)" }}>
              <div style={{ fontSize: 11, color: "var(--mute)", fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>7-day trend</div>
              <div style={{ marginTop: 6 }}><Trend value={z.trend} /></div>
            </div>
            <div style={{ paddingLeft: 14, borderLeft: "1px solid var(--border)" }}>
              <div style={{ fontSize: 11, color: "var(--mute)", fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>Status</div>
              <div style={{ marginTop: 6 }}><RiskPill band={z.band} dot /></div>
            </div>
          </div>
        </div>
      </div>
      <div className="panel-body">
        <div className="panel-sec-label">Detections — last 30 days</div>
        <div className="scatter">
          <div className="axis" style={{ top: "30%" }}></div>
          <div className="axis" style={{ top: "60%" }}></div>
          {dots.map((d, i) => (
            <div key={i} className="dot" style={{ left: d.x + "%", bottom: (d.y * 0.82) + "%", background: V.riskColor(d.band) }}></div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--mute)", marginTop: 6 }}>
          <span>30 days ago</span><span>Today</span>
        </div>

        <div className="panel-sec-label">Species breakdown</div>
        {z.breakdown.map(([k, pct], i) => (
          <div className="bd-row" key={k}>
            <span className="nm">{V.SPECIES[k].name}</span>
            <span className="track"><i style={{ width: (animated ? pct : 0) + "%", transitionDelay: (i * 80) + "ms" }}></i></span>
            <span className="pct">{pct}%</span>
          </div>
        ))}

        <div className="panel-sec-label">Treatment history</div>
        {z.history.length ? z.history.map(([when, what], i) => (
          <div className="th-item" key={i}>
            <span className="th-check"><Icon name="check" /></span>
            <span className="th-when">{when}</span>
            <span className="th-what">{what}</span>
          </div>
        )) : <div style={{ fontSize: 13.5, color: "var(--mute)", padding: "4px 0" }}>No treatments logged yet.</div>}
      </div>
      <div className="panel-foot">
        <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => onAssign(z.num)}>
          Assign Treatment Task <Icon name="arrowright" size={16} />
        </button>
      </div>
    </SlidePanel>
  );
}

/* ============================================================
   OVERVIEW
   ============================================================ */
function OverviewPage({ app }) {
  const V = window.VIGIL;
  const s = V.stats;
  const [feed, setFeed] = useState(V.DETECTIONS);
  const incomingRef = useRef(0);

  // simulate live feed: new item slides in every ~9s
  useEffect(() => {
    const iv = setInterval(() => {
      const inc = V.INCOMING[incomingRef.current % V.INCOMING.length];
      incomingRef.current++;
      const item = { ...inc, id: "live" + Date.now(), ago: "just now", _fresh: true };
      setFeed((f) => [item, ...f.map((x) => ({ ...x, _fresh: false }))].slice(0, 8));
    }, 9000);
    return () => clearInterval(iv);
  }, []);

  const ranking = useMemo(() => V.ZONES.slice().sort((a, b) => b.score - a.score).slice(0, 5), []);
  const tasks = app.tasks.slice(0, 4);

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Good morning, leader</div>
          <div className="page-sub">Greenhouse A · Summer 2025 · Overnight activity summarised below.</div>
        </div>
        <button className="btn btn-primary" onClick={() => app.openComposer({})}><Icon name="plus" size={16} /> Assign task</button>
      </div>

      {/* stat cards */}
      <div className="stat-row" style={{ marginBottom: 16 }}>
        <StatCard label="Total Detections" value={s.detections} delta deltaDir="up" deltaLabel={`${s.detectionsDelta} today`} icon="pin" iconBg="var(--risk-high-bg)" iconColor="var(--risk-high)" />
        <StatCard label="Active Hotspots" value={s.hotspots} delta deltaDir="up" deltaLabel={`${s.hotspotsDelta} overnight`} icon="flame" iconBg="var(--risk-med-bg)" iconColor="var(--risk-med)" />
        <StatCard label="Tasks Pending" value={s.tasksPending} delta deltaDir="flat" deltaLabel={`${s.tasksUrgent} urgent`} icon="clipboard" iconBg="var(--primary-pale)" iconColor="var(--ink-deep)" />
        <StatCard label="Rows Scouted" value={s.scouted} total={s.scoutedTotal} delta deltaDir="flat" deltaLabel="84% of greenhouse" icon="rows" iconBg="var(--canvas-soft)" iconColor="var(--body)" />
      </div>

      {/* map + feed */}
      <div className="row-60-40" style={{ marginBottom: 16 }}>
        <div className="card" style={{ padding: 18 }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div><div className="sec-title">Floor Plan Heatmap</div><div className="sec-sub">Live risk across all 42 rows · click a zone for detail</div></div>
            <span className="link-arrow" onClick={() => app.navigate("floorplan")}>View full floor plan <Icon name="arrowright" size={14} /></span>
          </div>
          <FloorPlanMap height={372} onZone={app.openZone} />
        </div>
        <div className="card" style={{ padding: 18, display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div className="sec-title" style={{ display: "flex", alignItems: "center", gap: 9 }}>
              Live Detections <span className="badge-live"><span className="dot"></span>3 active</span>
            </div>
          </div>
          <div className="feed" style={{ maxHeight: 372 }}>
            {feed.map((d) => <FeedItem key={d.id} d={d} fresh={d._fresh} onClick={() => app.openZone(d.zone)} />)}
          </div>
        </div>
      </div>

      {/* ranking + tasks */}
      <div className="row-60-40">
        <div className="card">
          <div className="sec-head" style={{ padding: "16px 18px 12px" }}>
            <div className="sec-title">Risk Ranking</div>
            <span className="link-arrow" onClick={() => app.navigate("floorplan")}>Floor plan <Icon name="arrowright" size={14} /></span>
          </div>
          <table className="tbl">
            <thead><tr><th style={{ width: 44 }}>#</th><th>Zone</th><th>Risk score</th><th>Top pest</th><th>Trend</th><th style={{ textAlign: "right" }}>Action</th></tr></thead>
            <tbody>
              {ranking.map((z, i) => (
                <tr key={z.id} className="clickable" onClick={() => app.openZone(z.num)}>
                  <td><span className="rank-badge">{i + 1}</span></td>
                  <td style={{ fontWeight: 600 }}>{z.label}</td>
                  <td><ScoreBadge score={z.score} /></td>
                  <td style={{ fontStyle: "italic" }}>{z.topName}</td>
                  <td><Trend value={z.trend} /></td>
                  <td style={{ textAlign: "right" }}>
                    <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); app.openComposer({ zone: z.num, pest: z.top }); }}>
                      {z.band === "low" ? "View" : "Assign task"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="sec-head" style={{ padding: "16px 18px 12px" }}>
            <div className="sec-title">Today's Tasks</div>
            <span className="link-arrow" onClick={() => app.navigate("campaigns")}>View all <Icon name="arrowright" size={14} /></span>
          </div>
          <div style={{ padding: "0 8px 8px" }}>
            {tasks.map((t) => <TaskMiniRow key={t.id} t={t} onClick={() => app.openZone(t.zone)} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskMiniRow({ t, onClick }) {
  const V = window.VIGIL;
  const w = V.workerById(t.worker);
  const statusMap = { pending: ["Pending", "var(--risk-med)"], in_progress: ["In progress", "var(--accent-cyan, #38c8ff)"], completed: ["Done", "var(--positive)"] };
  const [lbl, col] = statusMap[t.status];
  return (
    <div className="zone-list-row" onClick={onClick} style={{ padding: "11px 12px" }}>
      <div className="zl-left">
        <span style={{ width: 9, height: 9, borderRadius: 99, background: col, flexShrink: 0 }}></span>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>Row {t.zone} · {t.product}</div>
          <div style={{ fontSize: 12, color: "var(--mute)", marginTop: 2 }}>{w.name}{t.priority === "urgent" && <span style={{ color: "var(--negative)", fontWeight: 700 }}> · URGENT</span>}</div>
        </div>
      </div>
      <span style={{ fontSize: 11.5, fontWeight: 700, color: col, letterSpacing: ".03em" }}>{lbl.toUpperCase()}</span>
    </div>
  );
}

/* ============================================================
   FLOOR PLAN
   ============================================================ */
function FloorPlanPage({ app }) {
  const V = window.VIGIL;
  const [uploaded, setUploaded] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [over, setOver] = useState(false);
  const [layers, setLayers] = useState({ detections: true, treatments: true, forecast: false });
  const fileRef = useRef();

  function startUpload() {
    setProcessing(true);
    setTimeout(() => { setProcessing(false); setUploaded(true); }, 2600);
  }

  if (!uploaded) {
    return (
      <div className="content-inner">
        <div className="page-head"><div><div className="page-title">Floor Plan</div><div className="page-sub">Upload a top-view photo of your greenhouse to map your rows.</div></div></div>
        <div className="card" style={{ padding: 40 }}>
          <div className={"dropzone" + (over ? " over" : "")}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); startUpload(); }}
            onClick={() => fileRef.current && fileRef.current.click()}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={startUpload} />
            {processing ? (
              <>
                <div className="dz-ic" style={{ background: "var(--primary-pale)" }}>
                  <div style={{ width: 26, height: 26, border: "3px solid var(--primary)", borderTopColor: "transparent", borderRadius: 99, animation: "spin 0.8s linear infinite" }}></div>
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 18 }}>Analysing floor plan…</div>
                <p style={{ fontSize: 14, color: "var(--body)" }}>Our AI is extracting your row layout. This takes ~15 s.</p>
              </>
            ) : (
              <>
                <div className="dz-ic"><Icon name="upload" size={26} /></div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 18 }}>Drop your greenhouse top-view photo</div>
                <p style={{ fontSize: 14, color: "var(--body)" }}>JPG or PNG · overhead angle</p>
                <button className="btn btn-primary" style={{ marginTop: 12 }}>Browse files</button>
                <p style={{ fontSize: 12.5, color: "var(--mute)", marginTop: 10, maxWidth: 320 }}>After upload, our AI extracts your row layout automatically and pins every detection to a zone.</p>
              </>
            )}
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const zonesSorted = V.ZONES.slice().sort((a, b) => b.score - a.score);
  return (
    <div className="content-inner">
      <div className="page-head">
        <div><div className="page-title">Floor Plan</div><div className="page-sub">Greenhouse A · 42 rows mapped · {V.ZONES.filter(z => z.band !== "low").length} zones flagged</div></div>
        <button className="btn btn-primary" onClick={() => app.openComposer({})}><Icon name="plus" size={16} /> Assign task</button>
      </div>
      <div className="row-70-30">
        <div className="card" style={{ padding: 16 }}>
          <FloorPlanMap height={560} selected={app.zonePanel} onZone={app.openZone} fillMode={layers.forecast ? "forecast" : "current"} projDay={layers.forecast ? 7 : 0} />
        </div>
        <div className="card" style={{ padding: 18, display: "flex", flexDirection: "column" }}>
          <button className="btn btn-tertiary btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => { setUploaded(false); }}><Icon name="upload" size={15} /> Re-upload plan</button>
          <div className="panel-sec-label" style={{ marginTop: 18 }}>Map layers</div>
          {[["detections", "Show detections"], ["treatments", "Show treatments"], ["forecast", "Show 7-day forecast"]].map(([k, lbl]) => (
            <div key={k} className={"lyr" + (layers[k] ? " on" : "")} onClick={() => setLayers((l) => ({ ...l, [k]: !l[k] }))}>
              <span className="box"><Icon name="check" /></span>{lbl}
            </div>
          ))}
          <div className="panel-sec-label" style={{ marginTop: 14 }}>All zones</div>
          <div className="zone-list" style={{ maxHeight: 300 }}>
            {zonesSorted.map((z) => (
              <div className="zone-list-row" key={z.id} onClick={() => app.openZone(z.num)}>
                <div className="zl-left">
                  <span className="zl-tag" style={{ background: V.riskColor(z.band) }}>{z.num}</span>
                  <div><div style={{ fontWeight: 600, fontSize: 13.5 }}>{z.label}</div><div style={{ fontSize: 11.5, color: "var(--mute)", fontStyle: "italic" }}>{z.topName}</div></div>
                </div>
                <ScoreBadge score={z.score} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginTop: 14, justifyContent: "center" }} onClick={() => app.openComposer({})}>Assign task</button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FORECAST
   ============================================================ */
function ForecastPage({ app }) {
  const V = window.VIGIL;

  return (
    <div className="content-inner">
      <div className="page-head">
        <div><div className="page-title">Forecast</div><div className="page-sub">Logistic-growth projection · days until each disease crosses its economic threshold.</div></div>
      </div>

      <div className="fc-scroll" style={{ marginBottom: 20 }}>
        {V.FORECASTS.map((f) => {
          const col = V.riskColor(f.band);
          const exceeded = f.eta <= 0;
          return (
            <div className="fc-card" key={f.key} style={{ borderLeftColor: col, background: exceeded ? "var(--risk-high-bg)" : "var(--canvas)" }}>
              <RiskPill band={f.band}>{f.status}</RiskPill>
              <div className="fc-sp">{f.name}</div>
              <div className="fc-common">{f.common}</div>
              <div className="fc-days" style={{ color: col }}>{exceeded ? "NOW" : f.eta}{!exceeded && <small> days</small>}</div>
              <div className="fc-u">{exceeded ? "threshold exceeded — treat immediately" : "until economic threshold"}</div>
              <div className="fc-meta">
                <div className="m"><span className="k">Affected zones</span><span className="v">Row {f.zones.join(", ")}</span></div>
                <div className="m"><span className="k">Current severity</span><span className="v">{f.sev}</span></div>
                <div className="m"><span className="k">Growth rate</span><span className="v mono">{f.r.toFixed(2)}/day</span></div>
                <div className="m"><span className="k">Threshold (K)</span><span className="v mono">{f.K}</span></div>
              </div>
              <button className="btn btn-primary btn-sm" style={{ justifyContent: "center" }} onClick={() => app.openComposer({ zone: f.zones[0], pest: f.key })}>
                Assign treatment <Icon name="arrowright" size={15} />
              </button>
            </div>
          );
        })}
      </div>

      <SpreadSim app={app} />
    </div>
  );
}

Object.assign(window, { ZoneDetailPanel, OverviewPage, FloorPlanPage, ForecastPage });
