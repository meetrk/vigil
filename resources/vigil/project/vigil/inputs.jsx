/* ============================================================
   Vigil v2 — Inputs & Pesticides page
   ============================================================ */
const { useState: useStateI, useMemo: useMemoI } = React;

function limitTone(pct) {
  if (pct >= 90) return ["var(--risk-high)", "high", "At legal limit"];
  if (pct >= 75) return ["var(--risk-med)", "med", "Near limit"];
  return ["var(--primary)", "low", "Within limit"];
}

function PesticideCard({ p, app }) {
  const [tone, band, note] = limitTone(p.pctLimit);
  const near = p.pctLimit >= 75;
  return (
    <div className="card pest-card">
      <div className="pest-head">
        <div>
          <div className="pest-name">{p.name}</div>
          <div className="pest-target">Targets {p.target}</div>
        </div>
        <span className="pest-cat">{p.cat}</span>
      </div>

      <div className="pest-grid">
        <div className="pest-stat"><span className="k">Used this season</span><span className="v">{p.used} <span style={{ fontSize: 13, color: "var(--mute)" }}>{p.unit}</span></span></div>
        <div className="pest-stat"><span className="k">Spend</span><span className="v">€{p.spend.toLocaleString()}</span></div>
      </div>

      <div>
        <div className="pest-row" style={{ marginBottom: 6 }}>
          <span style={{ color: "var(--mute)", fontWeight: 600 }}>Regulatory limit</span>
          <span style={{ fontWeight: 700, color: tone }}>{p.used} / {p.limit} {p.unit} · {p.pctLimit}%</span>
        </div>
        <div className="pest-limit-track"><i style={{ width: p.pctLimit + "%", background: tone }}></i></div>
        <div className="pest-row" style={{ marginTop: 7 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span className={"pill pill-" + band} style={{ fontSize: 11 }}>{near && <span className="pdot"></span>}{note}</span>
            {near && <button className="ask-ai-link" onClick={() => app.askAI(`Am I near my ${p.chem} legal limit?`)}><Icon name="sparkle" size={13} /> Ask AI</button>}
          </span>
          <span style={{ fontSize: 12, color: "var(--mute)", whiteSpace: "nowrap" }}>€{p.price.toFixed(2)}/{p.unit}</span>
        </div>
        <div style={{ fontSize: 12, color: "var(--mute)", marginTop: 4 }}>Last applied: {p.lastApplied}</div>
      </div>

      <button className="btn btn-secondary btn-sm" style={{ width: "100%", justifyContent: "center", marginTop: 2 }} onClick={() => app.openComposer({ pest: "", product: "" })}>Log application</button>
    </div>
  );
}

function InputsPage({ app }) {
  const V = window.VIGIL;
  const ph = V.PH;
  const budget = V.PEST_BUDGET;
  const budgetPct = Math.round((budget.spent / budget.cap) * 100);
  // pH gauge position 0..1 across min..max
  const phPct = ((ph.current - ph.min) / (ph.max - ph.min)) * 100;
  const loPct = ((ph.targetLo - ph.min) / (ph.max - ph.min)) * 100;
  const hiPct = ((ph.targetHi - ph.min) / (ph.max - ph.min)) * 100;
  const phIn = ph.current >= ph.targetLo && ph.current <= ph.targetHi;

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Inputs &amp; Pesticides</div>
          <div className="page-sub">Track chemical usage, cost, regulatory limits and pH balancing across the greenhouse.</div>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-tertiary"><Icon name="download" size={16} /> Export log</button>
          <button className="btn btn-primary" onClick={() => app.openComposer({})}><Icon name="plus" size={16} /> Log application</button>
        </div>
      </div>

      {/* top stats */}
      <div className="stat-row" style={{ marginBottom: 16 }}>
        <div className="card stat-card">
          <div className="label">Monthly Spend <span className="info-i">i</span></div>
          <div className="icon" style={{ background: "var(--primary-soft)", color: "var(--primary-700)" }}><Icon name="coin" /></div>
          <div className="value">€<CountUp to={Math.round(budget.spent)} /></div>
          <div className="delta delta-flat">of €{budget.cap.toLocaleString()} · {budgetPct}% used</div>
        </div>
        <div className="card stat-card">
          <div className="label">Products in Use <span className="info-i">i</span></div>
          <div className="icon" style={{ background: "#f0ecfb", color: "#8b5cf6" }}><Icon name="flask" /></div>
          <div className="value"><CountUp to={V.PESTICIDES.length} /></div>
          <div className="delta delta-flat">across 4 pest targets</div>
        </div>
        <div className="card stat-card">
          <div className="label">Near Legal Limit <span className="info-i">i</span></div>
          <div className="icon" style={{ background: "var(--risk-med-bg)", color: "var(--risk-med)" }}><Icon name="shield2" /></div>
          <div className="value"><CountUp to={V.PESTICIDES.filter(p => p.pctLimit >= 75).length} /></div>
          <div className="delta delta-up bad">Abamectin at 92%</div>
        </div>
        <div className="card stat-card">
          <div className="label">pH Balance <span className="info-i">i</span></div>
          <div className="icon" style={{ background: phIn ? "var(--risk-low-bg)" : "var(--risk-med-bg)", color: phIn ? "var(--primary)" : "var(--risk-med)" }}><Icon name="droplet" /></div>
          <div className="value">{ph.current}</div>
          <div className={"delta " + (phIn ? "delta-down good" : "delta-up bad")}>{phIn ? "In target range" : "Out of range"}</div>
        </div>
      </div>

      {/* budget bar */}
      <div className="card chart-card" style={{ marginBottom: 16 }}>
        <div className="sec-head" style={{ marginBottom: 14 }}>
          <div><div className="sec-title">Pesticide Budget</div><div className="sec-sub">Season-to-date spend vs. allocated budget</div></div>
          <div style={{ textAlign: "right" }}>
            <div className="display" style={{ fontSize: 22, whiteSpace: "nowrap" }}>€{budget.spent.toLocaleString()} <span style={{ fontSize: 14, color: "var(--mute)", fontWeight: 600 }}>/ €{budget.cap.toLocaleString()}</span></div>
            <div style={{ fontSize: 12, color: "var(--positive)", fontWeight: 600 }}>€{(budget.cap - budget.spent).toLocaleString()} remaining</div>
          </div>
        </div>
        <div className="budget-bar"><i style={{ width: budgetPct + "%" }}></i></div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11.5, color: "var(--mute)" }}>
          <span>€0</span><span>{budgetPct}% used</span><span>€{budget.cap.toLocaleString()}</span>
        </div>
      </div>

      {/* pesticide cards */}
      <div className="sec-title" style={{ fontSize: 18, margin: "4px 2px 14px" }}>Pesticide Usage &amp; Limits</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 20 }}>
        {V.PESTICIDES.map((p) => <PesticideCard key={p.id} p={p} app={app} />)}
      </div>

      {/* pH balancer + field metrics + spend trend */}
      <div className="row-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        {/* pH balancer */}
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">pH Balancer</div><div className="sec-sub">Auto-dosing · {ph.status}</div></div>
            <span className={"pill " + (ph.auto ? "pill-low" : "pill-neutral")}><span className="pdot"></span>{ph.auto ? "Auto" : "Manual"}</span>
          </div>
          <div style={{ textAlign: "center", margin: "18px 0 6px" }}>
            <div className="display" style={{ fontSize: 46, color: phIn ? "var(--primary)" : "var(--risk-med)", lineHeight: 1 }}>{ph.current}</div>
            <div style={{ fontSize: 12.5, color: "var(--mute)", marginTop: 4 }}>Target {ph.targetLo}–{ph.targetHi}</div>
          </div>
          {/* range bar */}
          <div style={{ position: "relative", height: 10, borderRadius: 99, background: "var(--card-soft)", margin: "16px 0 8px", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: loPct + "%", width: (hiPct - loPct) + "%", top: 0, bottom: 0, background: "var(--primary-soft)" }}></div>
          </div>
          <div style={{ position: "relative", height: 18, marginTop: -16 }}>
            <div style={{ position: "absolute", left: phPct + "%", top: -2, width: 14, height: 14, borderRadius: 99, background: "#fff", border: "3px solid " + (phIn ? "var(--primary)" : "var(--risk-med)"), transform: "translateX(-50%)", boxShadow: "var(--sh-card)" }}></div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--mute)" }}><span>{ph.min}</span><span>{ph.max}</span></div>
          <div className="dbars" style={{ marginTop: 16, height: 50 }}>
            {ph.history.map((v, i) => { const t = (v - 6) / 1.2; return <i key={i} style={{ height: (30 + (v - 6) / 1.5 * 60) + "%", background: window.rampColor(["#16a34a", "#22c55e", "#f59e0b"], Math.max(0, Math.min(1, t))) }} />; })}
          </div>
          <div style={{ fontSize: 12, color: "var(--mute)", marginTop: 8, textAlign: "center" }}>Last dose: {ph.dosed}</div>
        </div>

        {/* field metrics gauge */}
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}><div><div className="sec-title">Field Metrics</div><div className="sec-sub">Soil &amp; climate overview</div></div></div>
          <div style={{ display: "grid", placeItems: "center", marginTop: 18 }}>
            <GaugeMeter size={250} segments={[{ w: 55, c: "#22c55e" }, { w: 30, c: "#38bdf8" }, { w: 15, c: "#cbd5d1" }]}
              centerLines={[{ k: "pH", v: "6.4" }, { k: "Leaf Temp", v: "26°C" }, { k: "Water", v: "1060 L" }]} />
          </div>
          <div className="legend-row" style={{ justifyContent: "center", marginTop: 8 }}>
            <span className="lg"><span className="sw" style={{ background: "#22c55e" }}></span>pH Level</span>
            <span className="lg"><span className="sw" style={{ background: "#38bdf8" }}></span>Water</span>
            <span className="lg"><span className="sw" style={{ background: "#cbd5d1" }}></span>Temp</span>
          </div>
        </div>

        {/* fertilizer + spend trend */}
        <div className="card chart-card">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="sec-title">Fertilizer Level</div><div className="sec-sub">Current dosage intensity</div></div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 8 }}>
            <span className="display" style={{ fontSize: 20 }}>Moderate–High</span>
          </div>
          <div style={{ marginTop: 12 }}><DivergingBars count={42} fill={74} height={64} /></div>
          <div style={{ height: 1, background: "var(--border)", margin: "18px 0" }}></div>
          <div className="sec-title" style={{ fontSize: 14, marginBottom: 10 }}>Weekly Spend</div>
          <AreaLineChart values={V.PEST_SPEND_SERIES.values} labels={V.PEST_SPEND_SERIES.weeks} color="#8b5cf6" height={120} unit="€" fmtY={(v) => "€" + Math.round(v)} />
        </div>
      </div>

      <div className="card chart-card" style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className="ai-orb"><Icon name="sparkle" size={19} /></span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "var(--head)" }}>Not sure which product to use, or worried about limits?</div>
            <div style={{ fontSize: 13, color: "var(--body)", marginTop: 2 }}>Ask the AI assistant for a treatment recommendation, or escalate to a plant-health expert.</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => app.askAI("Am I near any pesticide legal limits?")}><Icon name="sparkle" size={16} /> Ask AI</button>
          <button className="btn btn-primary" onClick={() => app.openExpert()}><Icon name="users" size={16} /> Ask an Expert</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { InputsPage });
