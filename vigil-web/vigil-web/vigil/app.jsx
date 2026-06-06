/* ============================================================
   Vigil — app shell, routing, Task Composer, toast, drawer
   ============================================================ */

const NAV = [
  ["overview", "Overview", "overview"],
  ["floorplan", "Floor Plan", "floorplan"],
  ["forecast", "Forecast", "forecast"],
  ["campaigns", "Campaigns", "campaigns"],
  ["history", "Action History", "history"],
];
const PAGE_CTX = {
  overview: "Greenhouse A · Summer 2025",
  floorplan: "Greenhouse A · 42 rows",
  forecast: "Logistic-growth model",
  campaigns: "4 campaigns",
  history: "Audit log",
  settings: "Farm configuration",
};
const PAGE_TITLE = { overview: "Overview", floorplan: "Floor Plan", forecast: "Forecast", campaigns: "Campaigns", history: "Action History", settings: "Settings" };

/* ---------- Task Composer ---------- */
function TaskComposer({ initial, onClose, onAssign }) {
  const V = window.VIGIL;
  const [zone, setZone] = useState(initial.zone || "");
  const [pest, setPest] = useState(initial.pest || "");
  const [product, setProduct] = useState("");
  const [worker, setWorker] = useState("");
  const [priority, setPriority] = useState("normal");
  const [notes, setNotes] = useState("");

  const products = ["Fungicide spray", "Biocontrol release", "Manual removal", "Irrigation adjust", "Insecticidal soap", "Sticky traps"];
  const canAssign = zone && pest && worker;

  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);

  function submit() {
    if (!canAssign) return;
    onAssign({ zone: Number(zone), pest: V.SPECIES[pest] ? V.SPECIES[pest].name : pest, product: product || "Fungicide spray", worker, priority });
  }

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">Assign Treatment Task</div>
            <div style={{ fontSize: 13, color: "var(--mute)", marginTop: 3 }}>Create a task and send it to a worker's iOS app.</div>
          </div>
          <button className="panel-close" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>Zone</label>
            <select className="select" value={zone} onChange={(e) => setZone(e.target.value)}>
              <option value="">Select a row…</option>
              {V.ZONES.map((z) => <option key={z.id} value={z.num}>{z.label} — {z.section}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Pest / issue</label>
            <select className="select" value={pest} onChange={(e) => setPest(e.target.value)}>
              <option value="">Select a pest…</option>
              {Object.entries(V.SPECIES).map(([k, s]) => <option key={k} value={k}>{s.name} ({s.common})</option>)}
              <option value="other">Other</option>
            </select>
          </div>
          <div className="field">
            <label>Treatment</label>
            <select className="select" value={product} onChange={(e) => setProduct(e.target.value)}>
              <option value="">Select a treatment…</option>
              {products.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Assign to</label>
            <select className="select" value={worker} onChange={(e) => setWorker(e.target.value)}>
              <option value="">Select a worker…</option>
              {V.WORKERS.map((w) => <option key={w.id} value={w.id} disabled={!w.online}>{w.name}{!w.online ? " (offline)" : ""}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Priority</label>
            <div className="seg">
              <button className={priority === "normal" ? "on" : ""} onClick={() => setPriority("normal")}>Normal</button>
              <button className={"" + (priority === "urgent" ? "on urgent" : "")} onClick={() => setPriority("urgent")}>Urgent</button>
            </div>
          </div>
          <div className="field">
            <label>Notes <span style={{ color: "var(--mute)", fontWeight: 400 }}>(optional)</span></label>
            <textarea className="textarea" placeholder="Application rate, coverage notes, anything the worker should know…" value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!canAssign} onClick={submit}>Assign Task <Icon name="arrowright" size={16} /></button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Notification drawer ---------- */
function NotificationDrawer({ onClose }) {
  const V = window.VIGIL;
  const colorOf = { high: "var(--negative)", med: "var(--risk-med)", low: "var(--positive)" };
  return (
    <SlidePanelDrawer onClose={onClose}>
      <div className="panel-head" style={{ alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19 }}>Notifications</div>
          <div style={{ fontSize: 12.5, color: "var(--mute)", marginTop: 2 }}>{V.NOTIFS.length} unread alerts</div>
        </div>
        <button className="panel-close" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div style={{ overflowY: "auto", flex: 1 }}>
        {V.NOTIFS.map((n) => (
          <div key={n.id} className="notif-item">
            <span className="notif-dot" style={{ background: colorOf[n.type] }}></span>
            <div className="notif-body">
              <div className="t">{n.t}</div>
              <div className="d">{n.d}</div>
              <div className="tm">{n.tm}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="panel-foot"><button className="btn btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>Mark all as read</button></div>
    </SlidePanelDrawer>
  );
}
function SlidePanelDrawer({ children, onClose }) {
  useEffect(() => { const h = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, []);
  return (<><div className="panel-scrim" onClick={onClose}></div><div className="drawer">{children}</div></>);
}

/* ---------- Toasts ---------- */
function ToastStack({ toasts }) {
  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={"toast" + (t.out ? " out" : "")}>
          <span className="tk"><Icon name="check" /></span>
          <div><div className="tt">{t.title}</div>{t.sub && <div className="ts">{t.sub}</div>}</div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   APP
   ============================================================ */
function App() {
  const V = window.VIGIL;
  const [route, setRoute] = useState("overview");
  const [zonePanel, setZonePanel] = useState(null);
  const [composer, setComposer] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [tasks, setTasks] = useState(() => V.loadTasks());
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((title, sub) => {
    const id = "ts" + Date.now();
    setToasts((t) => [...t, { id, title, sub }]);
    setTimeout(() => setToasts((t) => t.map((x) => x.id === id ? { ...x, out: true } : x)), 3000);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3320);
  }, []);

  const navigate = useCallback((r) => { setRoute(r); setZonePanel(null); document.querySelector(".content") && (document.querySelector(".content").scrollTop = 0); }, []);
  const openZone = useCallback((num) => setZonePanel(num), []);
  const openComposer = useCallback((init) => { setZonePanel(null); setComposer(init || {}); }, []);

  function assignTask({ zone, pest, product, worker, priority }) {
    const w = V.workerById(worker);
    const newTask = { id: "t" + Date.now(), zone, pest, product, worker, priority, status: "pending", by: "Leader", ago: "just now" };
    const next = [newTask, ...tasks];
    setTasks(next); V.saveTasks(next);
    setComposer(null);
    showToast(`Task assigned to ${w.name}`, `Row ${zone} · ${product}`);
  }

  const app = { route, navigate, openZone, openComposer, zonePanel, tasks, showToast };

  return (
    <div className="shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sb-brand">
          <div className="sb-logo"><Icon name="eye" size={22} /></div>
          <div>
            <div className="sb-brand-name">Vigil</div>
            <div className="sb-brand-sub">Hofgut Grünwald</div>
          </div>
        </div>
        <nav className="sb-nav">
          {NAV.map(([k, lbl, ic]) => (
            <button key={k} className={"sb-item" + (route === k ? " active" : "")} onClick={() => navigate(k)}>
              <Icon name={ic} /> {lbl}
            </button>
          ))}
          <div className="sb-divider"></div>
          <button className={"sb-item" + (route === "settings" ? " active" : "")} onClick={() => navigate("settings")}>
            <Icon name="settings" /> Settings
          </button>
        </nav>
        <div className="sb-foot">
          <div className="sb-online"><span className="dot"></span>3 workers active</div>
          <div className="sb-signout"><Icon name="signout" size={17} /> Sign out</div>
        </div>
      </aside>

      {/* Main */}
      <div className="main">
        <header className="topbar">
          <div className="tb-crumb">
            <span className="page">{PAGE_TITLE[route]}</span>
            <span className="ctx">{PAGE_CTX[route]}</span>
          </div>
          <div className="tb-right">
            <button className="tb-icon-btn" onClick={() => setDrawer(true)}>
              <Icon name="bell" /><span className="tb-badge">{V.NOTIFS.length}</span>
            </button>
            <div className="tb-user">
              <span className="tb-avatar">LE</span>
              <div><div className="nm">Leader</div><div className="rl">Head agronomist</div></div>
            </div>
          </div>
        </header>

        <main className="content">
          {route === "overview" && <OverviewPage app={app} />}
          {route === "floorplan" && <FloorPlanPage app={app} />}
          {route === "forecast" && <ForecastPage app={app} />}
          {route === "campaigns" && <CampaignsPage app={app} />}
          {route === "history" && <HistoryPage app={app} />}
          {route === "settings" && <SettingsPage app={app} />}

          {zonePanel != null && <ZoneDetailPanel num={zonePanel} onClose={() => setZonePanel(null)} onAssign={(z) => openComposer({ zone: z })} />}
          {drawer && <NotificationDrawer onClose={() => setDrawer(false)} />}
        </main>
      </div>

      {composer && <TaskComposer initial={composer} onClose={() => setComposer(null)} onAssign={assignTask} />}
      <ToastStack toasts={toasts} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
