/* ============================================================
   VIGIL — Tasks flow screens
   TaskList · TaskDetail · TreatmentLogger
   ============================================================ */

const STATUS_META = {
  pending:     { label: 'Pending',      pill: 'pill-normal',   stripe: 'var(--negative)' },
  in_progress: { label: 'In progress',  pill: 'pill-progress', stripe: 'var(--warning-deep)' },
  completed:   { label: 'Done',         pill: 'pill-done',     stripe: 'var(--positive)' },
};

/* ====================== 8 · TASK LIST ====================== */
function TaskCard({ t, onView }) {
  const pest = D.pests[t.pestKey];
  const sm = STATUS_META[t.status];
  const done = t.status === 'completed';
  return (
    <button className="card" onClick={() => onView(t)}
      style={{ display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer', border: 'none', padding: 0, overflow: 'hidden', opacity: done ? .66 : 1 }}>
      <div style={{ display: 'flex' }}>
        <span style={{ width: 5, flex: '0 0 5px', background: sm.stripe }}></span>
        <div style={{ flex: 1, padding: 18 }}>
          <div className="between" style={{ alignItems: 'flex-start' }}>
            <div>
              {t.priority === 'urgent'
                ? <span className="pill pill-urgent"><span className="pdot"></span>Urgent</span>
                : <span className="pill pill-normal">Normal</span>}
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, marginTop: 10 }}>{t.row}</div>
              <div className="latin" style={{ fontSize: 13 }}>{pest.name}</div>
            </div>
            <span className={'pill ' + sm.pill}>{sm.label}</span>
          </div>
          <hr className="divider" style={{ margin: '14px 0' }} />
          <Meta icon="pillIcon">{t.product}</Meta>
          <div className="row" style={{ gap: 16, marginTop: 8 }}>
            <Meta icon="person">{t.assignedBy.split(' (')[0]}</Meta>
            <Meta icon="clock">{t.assignedAgo}</Meta>
          </div>
        </div>
      </div>
    </button>
  );
}

function TaskList({ tasks, onView }) {
  const [filter, setFilter] = useState('all');
  const filters = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'in_progress', label: 'In progress' },
    { key: 'completed', label: 'Done' },
  ];
  const shown = tasks.filter(t => filter === 'all' || t.status === filter);
  const counts = {
    pending: tasks.filter(t => t.status === 'pending').length,
    urgent: tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length,
  };

  return (
    <div className="screen fade-enter">
      <div className="screen-head">
        <div className="between">
          <div>
            <div className="eyebrow">{D.farm.greenhouse}</div>
            <h1 className="largetitle" style={{ marginTop: 8 }}>My tasks</h1>
          </div>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--ink)', color: 'var(--primary)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-display)' }}>
            {D.worker.initials}
          </div>
        </div>
        {counts.urgent > 0 && (
          <div className="card" style={{ marginTop: 18, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: 'var(--shadow-card)' }}>
            <span style={{ width: 38, height: 38, flex: '0 0 38px', borderRadius: '50%', background: 'var(--negative-pale)', color: 'var(--negative-deep)', display: 'grid', placeItems: 'center' }}>
              <Icon name="alert" size={19} />
            </span>
            <div style={{ fontSize: 13.5, color: 'var(--ink)', fontWeight: 500 }}>
              <strong style={{ fontWeight: 700 }}>{counts.urgent} urgent treatments</strong> waiting. Earlier is better for grey mould.
            </div>
          </div>
        )}
      </div>

      <div className="chips" style={{ marginBottom: 4 }}>
        {filters.map(f => (
          <button key={f.key} className={'chip' + (filter === f.key ? ' on' : '')} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="scroll-body" style={{ paddingTop: 10 }}>
        {shown.length === 0 ? (
          <div className="empty">
            <div className="emoji-frame"><Icon name="checkCircle" size={40} stroke={1.6} /></div>
            <h3>All clear here</h3>
            <p>No {filter !== 'all' ? filters.find(f=>f.key===filter).label.toLowerCase() : ''} tasks right now. New ones land here the moment the leader assigns them.</p>
          </div>
        ) : (
          <div className="stack">
            {shown.map(t => <TaskCard key={t.id} t={t} onView={onView} />)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ====================== 9 · TASK DETAIL ====================== */
function InfoBlock({ icon, tint, label, children }) {
  return (
    <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
      <span style={{ width: 40, height: 40, flex: '0 0 40px', borderRadius: 12, background: tint || 'var(--canvas-soft)', color: 'var(--ink-deep)', display: 'grid', placeItems: 'center' }}>
        <Icon name={icon} size={19} />
      </span>
      <div style={{ flex: 1, paddingTop: 1 }}>
        <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
        {children}
      </div>
    </div>
  );
}

function TaskDetail({ task, onBack, onStart, onLog }) {
  const pest = D.pests[task.pestKey];
  const sm = STATUS_META[task.status];
  return (
    <div className="screen push-enter">
      <div className="nav-head">
        <button className="iconbtn" onClick={onBack}><Icon name="chevronLeft" size={20} /></button>
        <div className="grow">
          <div className="title">{task.row} treatment</div>
        </div>
        <span className={'pill ' + sm.pill}>{sm.label}</span>
      </div>

      <div className="scroll-body" style={{ paddingTop: 6 }}>
        {task.priority === 'urgent' && task.status !== 'completed' && (
          <div className="card-dark" style={{ padding: '14px 18px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Icon name="zap" size={20} style={{ color: 'var(--primary)' }} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>Urgent — assigned {task.assignedAgo}</span>
          </div>
        )}

        <div className="card stack" style={{ gap: 20 }}>
          <InfoBlock icon="pin" label="Zone">
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>{task.row} · {task.section}</div>
            <div style={{ fontSize: 13.5, color: 'var(--body)' }}>{task.crop} · 180 m row</div>
            <div className="mono" style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 2 }}>{task.tag}</div>
          </InfoBlock>
          <hr className="divider" />
          <InfoBlock icon="bug" tint="var(--negative-pale)" label="Pest">
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>{pest.common}</div>
            <div className="latin" style={{ fontSize: 13.5 }}>{pest.name}</div>
            <div style={{ marginTop: 6 }}><RiskPill risk={pest.risk} /></div>
          </InfoBlock>
          <hr className="divider" />
          <InfoBlock icon="pillIcon" tint="var(--primary-pale)" label="Treatment">
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>{task.product}</div>
            <div style={{ fontSize: 13.5, color: 'var(--body)', marginTop: 2 }}>Concentration: <span className="mono">{task.concentration}</span></div>
            <div style={{ fontSize: 13.5, color: 'var(--body)', marginTop: 6, lineHeight: 1.5 }}>{task.note}</div>
          </InfoBlock>
        </div>

        <div className="card-sage" style={{ marginTop: 14, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--ink)', color: 'var(--primary)', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700 }}>MH</span>
          <div style={{ fontSize: 13.5 }}>
            <span style={{ color: 'var(--mute)' }}>Assigned by </span>
            <strong>{task.assignedBy.split(' (')[0]}</strong>
            <span style={{ color: 'var(--mute)' }}> · {task.assignedAgo}</span>
          </div>
        </div>
      </div>

      {/* sticky action */}
      <div style={{ flex: '0 0 auto', background: 'var(--canvas)', borderTop: '1px solid var(--card-line)', padding: '14px 20px 26px' }}>
        {task.status === 'pending' && (
          <button className="btn btn-primary" onClick={() => onStart(task)}><Icon name="play" size={16} fill="currentColor" stroke={0} /> Start task</button>
        )}
        {task.status === 'in_progress' && (
          <button className="btn btn-primary" onClick={() => onLog(task)}>Log treatment <Icon name="arrowRight" size={18} /></button>
        )}
        {task.status === 'completed' && (
          <button className="btn btn-secondary" disabled style={{ opacity: 1, color: 'var(--positive-deep)', background: 'var(--primary-pale)', boxShadow: 'none' }}>
            <Icon name="checkCircle" size={18} /> Treatment completed
          </button>
        )}
      </div>
    </div>
  );
}

/* ==================== 10 · TREATMENT LOGGER ==================== */
function TreatmentLogger({ task, onClose, onSubmit }) {
  const [hasPhoto, setHasPhoto] = useState(false);
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose}></div>
      <div className="sheet" style={{ maxHeight: '88%' }}>
        <div className="sheet-handle"></div>
        <div className="sheet-scroll">
          <div className="between">
            <div>
              <span className="eyebrow">Closing the loop</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21, marginTop: 4 }}>Log treatment</h3>
            </div>
            <button className="iconbtn ghost" onClick={onClose}><Icon name="x" size={20} /></button>
          </div>
          <div className="latin" style={{ fontSize: 13.5, marginTop: 2 }}>{task.row} · {D.pests[task.pestKey].name}</div>

          <div style={{ marginTop: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Proof photo (optional)</div>
            <div style={{ position: 'relative' }} onClick={() => setHasPhoto(true)}>
              <image-slot id="vigil-treatment-photo" style={{ width: '100%', height: 170 }} shape="rounded" radius="16"
                placeholder="Tap to add a treatment photo"></image-slot>
            </div>
          </div>

          <div className="card-sage" style={{ marginTop: 14, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="between">
              <span style={{ fontSize: 13.5, color: 'var(--body)' }}>Product</span>
              <span style={{ fontSize: 13.5, fontWeight: 600, textAlign: 'right', maxWidth: 200 }}>{task.product}</span>
            </div>
            <hr className="divider" />
            <div className="between">
              <span style={{ fontSize: 13.5, color: 'var(--body)' }}>Concentration</span>
              <span className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>{task.concentration}</span>
            </div>
            <hr className="divider" />
            <div className="between">
              <span style={{ fontSize: 13.5, color: 'var(--body)' }}>Logged at</span>
              <span className="mono" style={{ fontSize: 13.5, color: 'var(--mute)' }}>Today · 9:41</span>
            </div>
            <hr className="divider" />
            <div className="between">
              <span style={{ fontSize: 13.5, color: 'var(--body)' }}>Applied by</span>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>{D.worker.name}</span>
            </div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={onSubmit}>
            <Icon name="check" size={18} stroke={2.4} /> Submit & mark done
          </button>
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--mute)', marginTop: 10 }}>
            The leader sees this on their dashboard instantly.
          </p>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { TaskList, TaskDetail, TreatmentLogger });
