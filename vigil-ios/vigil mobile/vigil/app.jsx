/* ============================================================
   VIGIL — app root: navigation + shared state
   ============================================================ */

function TabBar({ tab, onTab }) {
  return (
    <div className="tabbar">
      <button className={'tab' + (tab === 'scout' ? ' active' : '')} onClick={() => onTab('scout')}>
        <span className="tabicon"><Icon name="leaf" size={20} /></span>
        Scout
      </button>
      <button className={'tab' + (tab === 'tasks' ? ' active' : '')} onClick={() => onTab('tasks')}>
        <span className="tabicon"><Icon name="checkCircle" size={20} /></span>
        Tasks
      </button>
    </div>
  );
}

function App() {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState('scout');
  const [view, setView] = useState('list');           // list | qr | walk | camera | taskdetail
  const [loadingList, setLoadingList] = useState(true);

  const [assignments] = useState(D.assignments);
  const [tasks, setTasks] = useState(D.tasks.map(t => ({ ...t })));
  const [activeA, setActiveA] = useState(null);
  const [activeT, setActiveT] = useState(null);

  const [pest, setPest] = useState({ open: false, fromFlag: false });
  const [logger, setLogger] = useState(false);
  const [toast, setToast] = useState(null);
  const [flash, setFlash] = useState(false);

  const [walkProg, setWalkProg] = useState(24);
  const [walkLogged, setWalkLogged] = useState(0);

  const toastRef = useRef(null);
  const showToast = (title, sub) => {
    setToast({ title, sub });
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), 3000);
  };

  const signIn = () => {
    setAuthed(true);
    setLoadingList(true);
    setTimeout(() => setLoadingList(false), 950);
  };

  const switchTab = (t) => { setTab(t); setView('list'); };

  // ---- Scout handlers ----
  const startScout = (a) => { setActiveA(a); setView('qr'); };
  const qrResolved = () => { setWalkProg(24); setWalkLogged(0); setView('walk'); };
  const openPestFromFlag = () => setPest({ open: true, fromFlag: true });
  const openPestFromCamera = () => { setView('walk'); setPest({ open: true, fromFlag: false }); };
  const logDetection = (p, sev) => {
    setPest({ open: false, fromFlag: false });
    setFlash(true);
    setTimeout(() => setFlash(false), 520);
    setWalkLogged(n => n + 1);
    setWalkProg(p2 => Math.min(100, p2 + 17));
    showToast('Detection logged', `${p.common} · ${activeA.row} · ${sev}`);
  };

  // ---- Task handlers ----
  const viewTask = (t) => { setActiveT(t); setView('taskdetail'); };
  const startTask = (t) => {
    const upd = { ...t, status: 'in_progress' };
    setTasks(ts => ts.map(x => x.id === t.id ? upd : x));
    setActiveT(upd);
  };
  const submitTreatment = () => {
    setTasks(ts => ts.map(x => x.id === activeT.id ? { ...x, status: 'completed' } : x));
    setLogger(false);
    setView('list');
    showToast('Treatment logged', `${activeT.row} marked done`);
  };

  const darkView = !authed || view === 'qr' || view === 'camera';
  const tabVisible = authed && view === 'list';

  // ---- render current screen ----
  let screen = null;
  if (!authed) {
    screen = <SignIn onSignIn={signIn} />;
  } else if (tab === 'scout') {
    if (view === 'list')   screen = <AssignmentList assignments={assignments} onStart={startScout} loading={loadingList} />;
    if (view === 'qr')     screen = <QRScan assignment={activeA} onResolved={qrResolved} onBack={() => setView('list')} />;
    if (view === 'walk')   screen = <LiveWalk assignment={activeA} progress={walkProg} logged={walkLogged}
                                       onBack={() => setView('list')} onCamera={() => setView('camera')} onFlag={openPestFromFlag} />;
    if (view === 'camera') screen = <CameraCapture onCancel={() => setView('walk')} onUse={openPestFromCamera} />;
  } else { // tasks
    if (view === 'list')       screen = <TaskList tasks={tasks} onView={viewTask} />;
    if (view === 'taskdetail') screen = <TaskDetail task={activeT} onBack={() => setView('list')} onStart={startTask} onLog={() => setLogger(true)} />;
  }

  return (
    <div id="stage">
      <div className="stage-caption"><span className="dot"></span>Vigil · Worker app · tap to walk the flow</div>
      <div className="phone" style={{ background: darkView ? 'var(--ink)' : 'var(--canvas-soft)' }}>
        <StatusBar dark={darkView} />
        <div className="viewport">
          {screen}
          {flash && <div className="flash"></div>}
          {pest.open && (
            <PestSheet fromFlag={pest.fromFlag}
              onClose={() => setPest({ open: false, fromFlag: false })}
              onLogged={logDetection} />
          )}
          {logger && activeT && (
            <TreatmentLogger task={activeT} onClose={() => setLogger(false)} onSubmit={submitTreatment} />
          )}
          {toast && (
            <div className="toast-wrap" style={{ paddingBottom: 22 }}>
              <div className="toast">
                <span className="check"><Icon name="check" size={20} stroke={2.6} /></span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{toast.title}</div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,.62)', marginTop: 1 }}>{toast.sub}</div>
                </div>
              </div>
            </div>
          )}
        </div>
        {tabVisible && <TabBar tab={tab} onTab={switchTab} />}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
