/* ============================================================
   Vigil — pages: Campaigns, Action History, Settings
   ============================================================ */

/* ============================================================
   CAMPAIGNS
   ============================================================ */
function CampaignsPage({ app }) {
  const V = window.VIGIL;
  const [sel, setSel] = useState(V.CAMPAIGNS[0]);
  const statusPill = { active: ["Active", "low"], scheduled: ["Scheduled", "med"], completed: ["Completed", "neutral"] };

  return (
    <div className="content-inner">
      <div className="page-head">
        <div><div className="page-title">Campaigns</div><div className="page-sub">Track active treatment campaigns and measure efficacy over time.</div></div>
        <button className="btn btn-primary" onClick={() => app.openComposer({})}><Icon name="plus" size={16} /> New campaign</button>
      </div>

      <div className="row-55-45">
        <div className="card">
          <table className="tbl">
            <thead><tr><th>Campaign</th><th>Zones</th><th>Status</th><th>Progress</th><th>Started</th></tr></thead>
            <tbody>
              {V.CAMPAIGNS.map((c) => {
                const [lbl, band] = statusPill[c.status];
                return (
                  <tr key={c.id} className="clickable" onClick={() => setSel(c)} style={sel.id === c.id ? { background: "var(--primary-pale)" } : null}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ color: "var(--body)" }}>{c.zones}</td>
                    <td><span className={"pill pill-" + band}>{band !== "neutral" && <span className="pdot"></span>}{lbl}</span></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <span className="pbar" style={{ width: 70 }}><i style={{ width: c.progress + "%", background: c.status === "completed" ? "var(--mute)" : "var(--ink-deep)" }}></i></span>
                        <span style={{ fontSize: 12.5, fontWeight: 600, width: 34 }}>{c.progress ? c.progress + "%" : "—"}</span>
                      </div>
                    </td>
                    <td style={{ color: "var(--mute)", fontSize: 12.5 }}>{c.started}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <EfficacyPanel c={sel} app={app} />
      </div>
    </div>
  );
}

function EfficacyPanel({ c, app }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setAnimated(false); const t = setTimeout(() => setAnimated(true), 60); return () => clearTimeout(t); }, [c.id]);
  const effBand = c.efficacy == null ? "neutral" : c.efficacy < 30 ? "high" : c.efficacy <= 60 ? "med" : "low";
  const effLabel = c.efficacy == null ? "—" : c.efficacy < 30 ? "Low" : c.efficacy <= 60 ? "Moderate" : "Strong";

  return (
    <div className="card" style={{ padding: 22, display: "flex", flexDirection: "column" }}>
      <div className="sec-head">
        <div>
          <div className="sec-title">{c.name}</div>
          <div className="sec-sub">{c.zones} · started {c.started}</div>
        </div>
        {c.efficacy != null && <span className={"pill pill-" + effBand} style={{ fontSize: 13 }}>{c.efficacy}% · {effLabel}</span>}
      </div>

      <div className="panel-sec-label" style={{ marginTop: 22 }}>Before / after risk</div>
      {c.bars.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {c.bars.map(([lbl, val], i) => {
            const band = window.VIGIL.riskBand(val);
            return (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "58px 1fr 44px", alignItems: "center", gap: 12 }}>
                <span className="mono" style={{ fontSize: 12.5, color: "var(--mute)" }}>{lbl}</span>
                <span className="pbar" style={{ height: 14, minWidth: 0 }}><i style={{ width: (animated ? val : 0) + "%", background: window.VIGIL.riskColor(band), transition: "width .8s cubic-bezier(.2,.8,.2,1)", transitionDelay: (i * 120) + "ms" }}></i></span>
                <span style={{ fontWeight: 700, fontSize: 13, textAlign: "right" }}>{val}%</span>
              </div>
            );
          })}
          <div style={{ fontSize: 11.5, color: "var(--positive)", fontWeight: 600, textAlign: "right" }}>↑ target trajectory</div>
        </div>
      ) : <div style={{ fontSize: 13.5, color: "var(--mute)" }}>No measurements yet — campaign not started.</div>}

      <div className="panel-sec-label" style={{ marginTop: 24 }}>Verdict</div>
      <div style={{ fontSize: 14, color: "var(--ink)", fontWeight: 600 }}>{c.verdict}</div>

      <div className="panel-sec-label" style={{ marginTop: 20 }}>Details</div>
      <div className="fc-meta" style={{ margin: 0, border: "none", padding: 0, gap: 8 }}>
        <div className="m"><span className="k">Product</span><span className="v">{c.product}</span></div>
        <div className="m"><span className="k">Application rate</span><span className="v mono">{c.rate}</span></div>
      </div>
      <div style={{ marginTop: 14, padding: 14, background: "var(--canvas-soft)", borderRadius: 12, fontSize: 13.5, color: "var(--body)", lineHeight: 1.5 }}>
        <span style={{ fontWeight: 600, color: "var(--ink)" }}>Notes · </span>{c.note}
      </div>

      <button className="btn btn-secondary" style={{ marginTop: 18, justifyContent: "center" }} onClick={() => app.openComposer({})}>Add follow-up task</button>
    </div>
  );
}

/* ============================================================
   ACTION HISTORY
   ============================================================ */
function HistoryPage({ app }) {
  const V = window.VIGIL;
  const [expanded, setExpanded] = useState(null);
  const [filters, setFilters] = useState({ range: "all", zone: "all", worker: "all", type: "all" });

  const filtered = V.HISTORY.filter((h) => {
    if (filters.zone !== "all" && String(h.zone) !== filters.zone) return false;
    if (filters.worker !== "all" && h.worker !== filters.worker) return false;
    if (filters.type !== "all" && h.treatment !== filters.type) return false;
    return true;
  });
  const statusMap = {
    completed: ["Completed", "low", "check"],
    followup: ["Follow-up needed", "med", "bell"],
    failed: ["Failed", "high", "close"],
  };
  const types = [...new Set(V.HISTORY.map((h) => h.treatment))];
  const zones = [...new Set(V.HISTORY.map((h) => h.zone))].sort((a, b) => a - b);

  return (
    <div className="content-inner">
      <div className="page-head">
        <div><div className="page-title">Action History</div><div className="page-sub">Audit log of every treatment applied across the greenhouse.</div></div>
        <button className="btn btn-tertiary"><Icon name="download" size={16} /> Export CSV</button>
      </div>

      <div className="filterbar" style={{ marginBottom: 16 }}>
        <select className="filter-select" value={filters.range} onChange={(e) => setFilters({ ...filters, range: e.target.value })}>
          <option value="all">All dates</option><option>Today</option><option>Last 7 days</option><option>Last 30 days</option>
        </select>
        <select className="filter-select" value={filters.zone} onChange={(e) => setFilters({ ...filters, zone: e.target.value })}>
          <option value="all">All zones</option>{zones.map((z) => <option key={z} value={z}>Row {z}</option>)}
        </select>
        <select className="filter-select" value={filters.worker} onChange={(e) => setFilters({ ...filters, worker: e.target.value })}>
          <option value="all">All workers</option>{V.WORKERS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <select className="filter-select" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="all">All treatments</option>{types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {(filters.zone !== "all" || filters.worker !== "all" || filters.type !== "all" || filters.range !== "all") &&
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ range: "all", zone: "all", worker: "all", type: "all" })}>Clear filters</button>}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--mute)" }}>{filtered.length} records</span>
      </div>

      <div className="card">
        <table className="tbl">
          <thead><tr><th>Date</th><th>Zone</th><th>Treatment</th><th>Product</th><th>Worker</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.map((h, i) => {
              const w = V.workerById(h.worker);
              const [lbl, band, ic] = statusMap[h.status];
              const open = expanded === h.id;
              return (
                <React.Fragment key={h.id}>
                  <tr className={"clickable" + (i % 2 ? " zebra" : "")} onClick={() => setExpanded(open ? null : h.id)}>
                    <td style={{ whiteSpace: "nowrap", color: "var(--body)" }}>{h.date}</td>
                    <td style={{ fontWeight: 600 }}>Row {h.zone}</td>
                    <td>{h.treatment}</td>
                    <td style={{ color: "var(--body)" }}>{h.product}</td>
                    <td><span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><span className="mini-avatar">{w.initials}</span>{w.name}</span></td>
                    <td><span className={"pill pill-" + band}><Icon name={ic} size={12} />{lbl}</span></td>
                  </tr>
                  {open && (
                    <tr className="hist-detail">
                      <td colSpan={6} style={{ padding: 0 }}>
                        <div className="hist-detail-inner">
                          <div className="hist-photo"><Icon name="image" /></div>
                          <div style={{ flex: 1 }}>
                            <div className="panel-sec-label" style={{ margin: "0 0 6px" }}>Notes</div>
                            <div style={{ fontSize: 14, color: "var(--body)", lineHeight: 1.5 }}>{h.note}</div>
                            <div style={{ display: "flex", gap: 24, marginTop: 12 }}>
                              <div><div className="eyebrow">Location</div><div className="mono" style={{ fontSize: 13, marginTop: 3 }}><Icon name="pin" size={13} /> {h.gps}</div></div>
                              <div><div className="eyebrow">Applied by</div><div style={{ fontSize: 13, marginTop: 3, fontWeight: 600 }}>{w.name}</div></div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
        {!filtered.length && (
          <div className="empty"><div className="ic"><Icon name="search" /></div><h3>No matching records</h3><p>Try widening your filters to see more treatment history.</p></div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   SETTINGS
   ============================================================ */
function SettingsPage({ app }) {
  const V = window.VIGIL;
  const [tab, setTab] = useState("farm");
  const tabs = [["farm", "Farm", "home"], ["workers", "Workers", "users"], ["greenhouses", "Greenhouses", "building"], ["notifications", "Notifications", "bell"], ["account", "Account", "settings"]];

  return (
    <div className="content-inner">
      <div className="page-head"><div><div className="page-title">Settings</div><div className="page-sub">Configure your farm, team, and alert thresholds.</div></div></div>

      <div style={{ display: "grid", gridTemplateColumns: "208px 1fr", gap: 24, alignItems: "start" }}>
        <div className="card" style={{ padding: 8 }}>
          {tabs.map(([k, lbl, ic]) => (
            <button key={k} className={"sb-item" + (tab === k ? " active" : "")} style={{ color: tab === k ? "var(--ink)" : "var(--body)", background: tab === k ? "var(--canvas-soft)" : "transparent" }} onClick={() => setTab(k)}>
              <span style={{ color: tab === k ? "var(--ink-deep)" : "var(--mute)" }}><Icon name={ic} size={18} /></span>{lbl}
            </button>
          ))}
        </div>

        <div className="card" style={{ padding: 28 }}>
          {tab === "farm" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 460 }}>
              <div className="sec-title" style={{ fontSize: 18 }}>Farm details</div>
              <div className="field"><label>Farm name</label><input className="input" defaultValue="Hofgut Grünwald" /></div>
              <div className="field"><label>Address</label><input className="input" defaultValue="Gärtnerweg 14, 82319 Starnberg, Germany" /></div>
              <div className="field"><label>Greenhouses</label><input className="input" defaultValue="3" style={{ maxWidth: 120 }} /></div>
              <button className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Save changes</button>
            </div>
          )}
          {tab === "workers" && (
            <div>
              <div className="sec-head" style={{ marginBottom: 16 }}>
                <div className="sec-title" style={{ fontSize: 18 }}>Workers</div>
                <button className="btn btn-primary btn-sm"><Icon name="plus" size={15} /> Invite by email</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {V.WORKERS.map((w) => (
                  <div key={w.id} className="zone-list-row" style={{ cursor: "default", border: "1px solid var(--border)" }}>
                    <div className="zl-left">
                      <span className="tb-avatar">{w.initials}</span>
                      <div><div style={{ fontWeight: 600 }}>{w.name}</div><div style={{ fontSize: 12, color: "var(--mute)" }}>{w.online ? `Online · ${w.rows} rows scouted today` : "Offline"}</div></div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="pill pill-neutral">Worker</span>
                      <button className="btn btn-ghost btn-sm" style={{ color: "var(--negative)" }}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === "greenhouses" && (
            <div>
              <div className="sec-title" style={{ fontSize: 18, marginBottom: 16 }}>Greenhouses</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[["Greenhouse A", "42 rows", "Summer 2025", true], ["Greenhouse B", "38 rows", "Summer 2025", false], ["Greenhouse C", "—", "Not configured", false]].map(([n, r, s, act], i) => (
                  <div key={i} className="zone-list-row" style={{ cursor: "default", border: "1px solid var(--border)" }}>
                    <div className="zl-left">
                      <span className="zl-tag" style={{ background: act ? "var(--ink-deep)" : "var(--mute)" }}><Icon name="building" size={16} /></span>
                      <div><div style={{ fontWeight: 600 }}>{n}</div><div style={{ fontSize: 12, color: "var(--mute)" }}>{r} · {s}</div></div>
                    </div>
                    {act ? <span className="pill pill-low"><span className="pdot"></span>Active</span> : <button className="btn btn-secondary btn-sm">Configure</button>}
                  </div>
                ))}
                <button className="btn btn-tertiary" style={{ alignSelf: "flex-start", marginTop: 6 }}><Icon name="plus" size={15} /> Add greenhouse</button>
              </div>
            </div>
          )}
          {tab === "notifications" && (
            <div style={{ maxWidth: 480 }}>
              <div className="sec-title" style={{ fontSize: 18, marginBottom: 16 }}>Alert thresholds</div>
              <div className="field" style={{ marginBottom: 18 }}>
                <label>Alert me when any zone reaches risk score</label>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <input type="range" min="50" max="100" defaultValue="80" style={{ flex: 1, accentColor: "var(--ink-deep)" }} />
                  <span className="mono" style={{ fontWeight: 700, fontSize: 15, width: 36 }}>80+</span>
                </div>
              </div>
              {[["New high-severity detections", true], ["Task completed by a worker", true], ["Forecast threshold within 7 days", true], ["Daily morning summary email", false]].map(([lbl, on], i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderTop: "1px solid var(--border)" }}>
                  <span style={{ fontSize: 14 }}>{lbl}</span>
                  <span style={{ width: 42, height: 24, borderRadius: 99, background: on ? "var(--primary)" : "var(--border-strong)", position: "relative", cursor: "pointer", flexShrink: 0 }}>
                    <span style={{ position: "absolute", top: 2, left: on ? 20 : 2, width: 20, height: 20, borderRadius: 99, background: "#fff", transition: "left .16s", boxShadow: "var(--sh-card)" }}></span>
                  </span>
                </div>
              ))}
            </div>
          )}
          {tab === "account" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 460 }}>
              <div className="sec-title" style={{ fontSize: 18 }}>Account</div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span className="tb-avatar" style={{ width: 56, height: 56, fontSize: 20 }}>LE</span>
                <div><div style={{ fontWeight: 700, fontSize: 16 }}>Leader</div><div style={{ fontSize: 13, color: "var(--mute)" }}>leader@hofgut-gruenwald.de</div></div>
              </div>
              <div className="field"><label>Display name</label><input className="input" defaultValue="Leader" /></div>
              <div className="field"><label>Email</label><input className="input" defaultValue="leader@hofgut-gruenwald.de" /></div>
              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn btn-primary">Save</button>
                <button className="btn btn-tertiary" style={{ color: "var(--negative)", borderColor: "var(--negative)" }}><Icon name="signout" size={16} /> Sign out</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CampaignsPage, HistoryPage, SettingsPage });
