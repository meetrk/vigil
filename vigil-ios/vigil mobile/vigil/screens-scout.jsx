/* ============================================================
   VIGIL — Scout flow screens
   SignIn · AssignmentList · QRScan · LiveWalk · Camera · PestSheet
   ============================================================ */
const { useState, useEffect, useRef } = React;
const D = window.VIGIL_DATA;

/* ---- Vigil mark: leaf / eye hybrid ---- */
function VigilMark({ size = 40, color = 'var(--primary)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="Vigil">
      <path d="M4 24C4 24 12 10 24 10C36 10 44 24 44 24C44 24 36 38 24 38C12 38 4 24 4 24Z"
            stroke={color} strokeWidth="3" />
      <circle cx="24" cy="24" r="7.5" fill={color} />
      <circle cx="26.5" cy="21.5" r="2.2" fill="var(--ink)" />
    </svg>
  );
}

/* ============================ 1 · SIGN-IN ============================ */
function SignIn({ onSignIn }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="screen dark fade-enter" style={{ padding: '0' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 28px 36px' }}>
        {/* hero photo band */}
        <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', height: 250, flex: '0 0 auto' }}>
          <image-slot id="vigil-signin-hero" style={{ width: '100%', height: '100%' }} shape="rounded" radius="24"
            placeholder="Greenhouse interior photo"></image-slot>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,15,12,.1), rgba(14,15,12,.78))', pointerEvents: 'none' }}></div>
          <div style={{ position: 'absolute', left: 20, bottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
            <VigilMark size={34} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, color: '#fff', letterSpacing: '-.01em' }}>Vigil</span>
          </div>
        </div>

        <div style={{ flex: 1 }}></div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 38, lineHeight: 1.04, color: '#fff', letterSpacing: '-.02em' }}>
          Scout.<br />Track.<br /><span style={{ color: 'var(--primary)' }}>Treat.</span>
        </h1>
        <p style={{ color: 'rgba(240,249,242,.66)', fontSize: 15, marginTop: 16, maxWidth: 280, lineHeight: 1.5 }}>
          Walk your rows, log what you find, and close out treatments — all in one place.
        </p>

        <div style={{ flex: '0 0 auto', marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button className="btn btn-primary" disabled={busy}
            onClick={() => { setBusy(true); setTimeout(onSignIn, 700); }}>
            {busy ? 'Signing in…' : 'Sign in to continue'}
          </button>
          <button className="btn" style={{ background: 'rgba(255,255,255,.08)', color: '#fff' }}>
            <Icon name="shield" size={18} /> Use single sign-on
          </button>
          <p style={{ textAlign: 'center', color: 'rgba(240,249,242,.4)', fontSize: 12, marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="lock" size={13} /> Secured by Clerk · {D.farm.name}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ====================== 2 · ASSIGNMENT LIST ====================== */
function AssignmentCard({ a, onStart }) {
  if (a.done) {
    return (
      <div className="card" style={{ opacity: .62, padding: 18 }}>
        <div className="between">
          <div className="row" style={{ gap: 10 }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--primary-pale)', color: 'var(--positive-deep)', display: 'grid', placeItems: 'center' }}>
              <Icon name="check" size={17} stroke={2.4} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{a.row}</div>
              <div style={{ fontSize: 13, color: 'var(--body)' }}>{a.crop} · {a.section}</div>
            </div>
          </div>
          <span className="pill pill-done">Scouted</span>
        </div>
      </div>
    );
  }
  return (
    <button className="card" onClick={() => onStart(a)}
      style={{ display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer', border: 'none', padding: 20 }}>
      <div className="between" style={{ alignItems: 'flex-start' }}>
        <div>
          <RiskPill risk={a.risk} />
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, marginTop: 12, letterSpacing: '-.01em' }}>{a.row}</div>
          <div style={{ fontSize: 14, color: 'var(--body)', marginTop: 2 }}>{a.crop} · {a.section}</div>
        </div>
        <span className="iconbtn" style={{ background: 'var(--primary)', color: 'var(--on-primary)', boxShadow: 'none' }}>
          <Icon name="arrowRight" size={18} stroke={2.2} />
        </span>
      </div>
      <div className="row" style={{ gap: 18, marginTop: 16 }}>
        <Meta icon="bug">{a.detections} this week</Meta>
        <Meta icon="ruler">{a.walk} walk</Meta>
      </div>
    </button>
  );
}

function AssignmentList({ assignments, onStart, loading }) {
  const active = assignments.filter(a => !a.done);
  const done = assignments.filter(a => a.done);
  return (
    <div className="screen fade-enter">
      <div className="screen-head">
        <div className="between">
          <div>
            <div className="eyebrow">{D.farm.date} · {D.farm.greenhouse}</div>
            <h1 className="largetitle" style={{ marginTop: 8 }}>Today's<br />scouting</h1>
          </div>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--ink)', color: 'var(--primary)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-display)' }}>
            {D.worker.initials}
          </div>
        </div>
        <div className="card-green" style={{ marginTop: 18, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Icon name="zap" size={20} style={{ color: 'var(--positive-deep)' }} />
          <div style={{ fontSize: 13.5, color: 'var(--ink-deep)', fontWeight: 500 }}>
            <strong style={{ fontWeight: 700 }}>2 high-risk rows</strong> need eyes first — sorted to the top.
          </div>
        </div>
      </div>

      <div className="scroll-body">
        {loading ? (
          <div className="stack">
            {[0,1,2].map(i => (
              <div key={i} className="card" style={{ padding: 20 }}>
                <div className="skel" style={{ width: 70, height: 22, borderRadius: 99 }}></div>
                <div className="skel" style={{ width: 120, height: 26, marginTop: 14 }}></div>
                <div className="skel" style={{ width: '60%', height: 14, marginTop: 10 }}></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="stack">
            {active.map(a => <AssignmentCard key={a.id} a={a} onStart={onStart} />)}
            {done.length > 0 && <div className="eyebrow" style={{ margin: '8px 2px 2px' }}>Completed · {done.length}</div>}
            {done.map(a => <AssignmentCard key={a.id} a={a} onStart={onStart} />)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ========================= 3 · QR SCAN ========================= */
function QRScan({ assignment, onResolved, onBack }) {
  const [resolved, setResolved] = useState(false);
  const [manual, setManual] = useState(false);
  const [digits, setDigits] = useState('');

  useEffect(() => {
    if (manual) return;
    const t = setTimeout(() => {
      setResolved(true);
      setTimeout(onResolved, 700);
    }, 2600);
    return () => clearTimeout(t);
  }, [manual]);

  const confirmManual = () => { setManual(false); setResolved(true); setTimeout(onResolved, 600); };

  return (
    <div className="screen dark fade-enter" style={{ overflow: 'hidden' }}>
      <div className="nav-head">
        <button className="iconbtn" style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }} onClick={onBack}>
          <Icon name="chevronLeft" size={20} />
        </button>
        <div>
          <div style={{ color: 'rgba(240,249,242,.6)', fontSize: 12, fontWeight: 600 }}>Scanning for</div>
          <div className="title" style={{ color: '#fff' }}>{assignment.row} · {assignment.crop}</div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <div className="viewfinder" style={{ background: '#05130a', boxShadow: resolved ? '0 0 0 3px var(--primary), 0 0 50px rgba(159,232,112,.5)' : '0 0 0 1px rgba(255,255,255,.08)', transition: 'box-shadow .3s' }}>
          {/* faux QR */}
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: resolved ? 1 : .5, transition: 'opacity .3s' }}>
            <Icon name={resolved ? 'checkCircle' : 'qr'} size={resolved ? 96 : 120} stroke={resolved ? 1.6 : 1.2}
              style={{ color: resolved ? 'var(--primary)' : 'rgba(159,232,112,.5)' }} />
          </div>
          {!resolved && <>
            <span className="vf-bracket tl"></span><span className="vf-bracket tr"></span>
            <span className="vf-bracket bl"></span><span className="vf-bracket br"></span>
            <span className="scanline"></span>
          </>}
        </div>
        <div style={{ textAlign: 'center', color: 'rgba(240,249,242,.7)', fontSize: 14, maxWidth: 240 }}>
          {resolved
            ? <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Tag found — opening {assignment.row}…</span>
            : <>Point at the QR tag on the row pole<div className="mono" style={{ marginTop: 6, color: 'rgba(240,249,242,.4)', fontSize: 12 }}>{assignment.tag}</div></>}
        </div>
      </div>

      <div style={{ background: 'var(--canvas)', borderRadius: '24px 24px 0 0', padding: '22px 24px 30px' }}>
        <button className="btn btn-secondary" onClick={() => setManual(true)}>
          <Icon name="plus" size={18} /> Enter row number manually
        </button>
      </div>

      {manual && (
        <>
          <div className="sheet-backdrop" onClick={() => setManual(false)}></div>
          <div className="sheet" style={{ maxHeight: '70%' }}>
            <div className="sheet-handle"></div>
            <div className="sheet-scroll">
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20 }}>Enter row number</h3>
              <p style={{ color: 'var(--body)', fontSize: 14, marginTop: 4 }}>Use the tag printed on the row pole.</p>
              <div style={{ margin: '20px 0', textAlign: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 44, letterSpacing: '.04em', minHeight: 54, color: digits ? 'var(--ink)' : 'var(--mute)' }} className="mono">
                {digits || '—'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, i) => k === '' ? <div key={i}></div> : (
                  <button key={i} onClick={() => k === '⌫' ? setDigits(d => d.slice(0,-1)) : setDigits(d => (d+k).slice(0,2))}
                    style={{ padding: '16px 0', borderRadius: 14, border: 'none', background: 'var(--canvas-soft)', fontSize: 22, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }} className="mono">
                    {k}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary" style={{ marginTop: 18 }} disabled={!digits} onClick={confirmManual}>
                Confirm row {digits && '· ' + digits}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ========================= 4 · LIVE WALK ========================= */
function LiveWalk({ assignment, progress, plants, logged, onBack, onCamera, onFlag }) {
  const pct = Math.round(progress);
  return (
    <div className="screen fade-enter">
      <div className="nav-head" style={{ paddingTop: 4 }}>
        <button className="iconbtn" onClick={onBack}><Icon name="chevronLeft" size={20} /></button>
        <div className="grow">
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17 }}>{assignment.row}</div>
          <div style={{ fontSize: 12.5, color: 'var(--body)' }}>{assignment.crop} · {assignment.section}</div>
        </div>
        <button className="iconbtn" onClick={onFlag} style={{ background: 'var(--warning-pale)', color: 'var(--warning-deep)' }}>
          <Icon name="flag" size={18} />
        </button>
      </div>

      <div className="scroll-body" style={{ paddingTop: 8 }}>
        {/* progress card */}
        <div className="card" style={{ padding: 18 }}>
          <div className="between" style={{ marginBottom: 10 }}>
            <span className="eyebrow">Row progress</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }} className="mono">{pct}%</span>
          </div>
          <div className="progress on-light"><i style={{ width: pct + '%' }}></i></div>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 16 }}>
            <div className="center-col" style={{ alignItems: 'flex-start', gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 18 }} className="mono">{Math.round(assignment.plants * progress/100)}</span>
              <span style={{ fontSize: 11.5, color: 'var(--mute)' }}>plants checked</span>
            </div>
            <div className="center-col" style={{ gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 18 }} className="mono">{logged}</span>
              <span style={{ fontSize: 11.5, color: 'var(--mute)' }}>logged</span>
            </div>
            <div className="center-col" style={{ alignItems: 'flex-end', gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 18 }} className="mono">{Math.round(parseInt(assignment.walk) * progress/100)} m</span>
              <span style={{ fontSize: 11.5, color: 'var(--mute)' }}>walked</span>
            </div>
          </div>
        </div>

        {/* live camera viewport (dark) */}
        <div className="card-dark" style={{ marginTop: 14, padding: 0, overflow: 'hidden', position: 'relative', height: 280 }}>
          <image-slot id="vigil-walk-preview" style={{ width: '100%', height: '100%' }} shape="rounded" radius="24"
            placeholder="Row / canopy photo"></image-slot>
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(14,15,12,.35), transparent 30%, transparent 70%, rgba(14,15,12,.5))' }}></div>
          <div style={{ position: 'absolute', top: 14, left: 14, display: 'flex', alignItems: 'center', gap: 7, background: 'rgba(14,15,12,.55)', backdropFilter: 'blur(6px)', padding: '6px 12px', borderRadius: 99, whiteSpace: 'nowrap' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }}></span>
            <span style={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>Live · {assignment.tag}</span>
          </div>
          <div style={{ position: 'absolute', bottom: 14, left: 14, color: 'rgba(255,255,255,.85)', fontSize: 12.5 }}>
            Spot something? Tap the camera to capture & identify.
          </div>
        </div>
      </div>

      {/* bottom control bar */}
      <div style={{ flex: '0 0 auto', background: 'var(--canvas)', borderTop: '1px solid var(--card-line)', padding: '14px 28px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button className="iconbtn" style={{ width: 52, height: 52 }} onClick={onFlag}><Icon name="gallery" size={22} /></button>
        <button onClick={onCamera}
          style={{ width: 76, height: 76, borderRadius: '50%', border: 'none', background: 'var(--primary)', color: 'var(--on-primary)', display: 'grid', placeItems: 'center', cursor: 'pointer', boxShadow: '0 8px 24px rgba(159,232,112,.5)' }}>
          <Icon name="camera" size={30} stroke={2} />
        </button>
        <button className="iconbtn" style={{ width: 52, height: 52 }} onClick={onFlag}><Icon name="mic" size={22} /></button>
      </div>
    </div>
  );
}

/* ========================= 5 · CAMERA ========================= */
function CameraCapture({ onCancel, onUse }) {
  const [shot, setShot] = useState(false);
  return (
    <div className="screen dark fade-enter">
      <div className="nav-head">
        <button className="iconbtn" style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }} onClick={onCancel}><Icon name="x" size={20} /></button>
        <div className="grow" style={{ textAlign: 'center', color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: 600, marginRight: 40 }}>
          {shot ? 'Review photo' : 'Frame the affected area'}
        </div>
      </div>

      <div style={{ flex: 1, padding: '0 20px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, position: 'relative', borderRadius: 24, overflow: 'hidden', background: '#05130a' }}>
          <image-slot id="vigil-camera-shot" style={{ width: '100%', height: '100%' }} shape="rounded" radius="24"
            placeholder="Pest / leaf close-up photo"></image-slot>
          {!shot && <>
            <span className="vf-bracket tl"></span><span className="vf-bracket tr"></span>
            <span className="vf-bracket bl"></span><span className="vf-bracket br"></span>
          </>}
          {!shot && (
            <div style={{ position: 'absolute', bottom: 14, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,.7)', fontSize: 12, textShadow: '0 1px 6px rgba(0,0,0,.6)' }}>
              Hold steady · good light helps the AI
            </div>
          )}
        </div>
      </div>

      <div style={{ flex: '0 0 auto', padding: '22px 28px 30px' }}>
        {!shot ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <button onClick={() => setShot(true)}
              style={{ width: 78, height: 78, borderRadius: '50%', border: '5px solid rgba(255,255,255,.85)', background: '#fff', cursor: 'pointer' }} aria-label="Shutter"></button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', flex: '0 0 130px' }} onClick={() => setShot(false)}>
              <Icon name="refresh" size={17} /> Retake
            </button>
            <button className="btn btn-primary grow" onClick={onUse}>
              Use photo <Icon name="arrowRight" size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ====================== 6 · PEST SHEET ====================== */
function PestSheet({ fromFlag, onClose, onLogged }) {
  const [phase, setPhase] = useState(fromFlag ? 'results' : 'analyzing'); // analyzing → results → voice
  const [selected, setSelected] = useState(null);
  const [severity, setSeverity] = useState('medium');
  const [recState, setRecState] = useState('idle'); // idle | recording | recorded
  const [recSecs, setRecSecs] = useState(0);

  useEffect(() => {
    if (phase !== 'analyzing') return;
    const t = setTimeout(() => { setPhase('results'); setSelected(0); }, 1900);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (recState !== 'recording') return;
    const t = setInterval(() => setRecSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [recState]);

  const cands = D.detection.candidates.map(c => ({ ...c, ...D.pests[c.key] }));
  const fmt = s => `0:${String(s).padStart(2, '0')}`;

  return (
    <>
      <div className="sheet-backdrop" onClick={phase === 'analyzing' ? null : onClose}></div>
      <div className="sheet">
        <div className="sheet-handle"></div>
        <div className="sheet-scroll">
          {phase === 'analyzing' && (
            <div style={{ padding: '40px 10px 50px', textAlign: 'center' }}>
              <div style={{ display: 'inline-grid', placeItems: 'center', width: 72, height: 72, borderRadius: '50%', background: 'var(--primary-pale)', marginBottom: 18 }}>
                <Icon name="leaf" size={32} style={{ color: 'var(--positive-deep)' }} className="rec-ring" />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21 }}>Identifying…</h3>
              <p style={{ color: 'var(--body)', fontSize: 14, marginTop: 6 }}>Running the on-device model against 38 pest classes.</p>
            </div>
          )}

          {phase === 'results' && (
            <div className="fade-up">
              <div className="between" style={{ marginBottom: 4 }}>
                <div>
                  <span className="eyebrow">AI detected · top 3</span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21, marginTop: 4 }}>Confirm the species</h3>
                </div>
                <image-slot id="vigil-pest-thumb" style={{ width: 52, height: 52 }} shape="rounded" radius="14" placeholder="Shot"></image-slot>
              </div>

              <div className="stack" style={{ gap: 10, marginTop: 16 }}>
                {cands.map((c, i) => {
                  const on = selected === i;
                  return (
                    <button key={c.key} onClick={() => setSelected(i)}
                      style={{ textAlign: 'left', width: '100%', cursor: 'pointer', border: 'none', borderRadius: 16, padding: 14,
                        background: on ? 'var(--primary-pale)' : 'var(--canvas-soft)',
                        boxShadow: on ? 'inset 0 0 0 2px var(--primary)' : 'none', transition: 'all .15s' }}>
                      <div className="between" style={{ alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <div className="row" style={{ gap: 8 }}>
                            <span style={{ fontWeight: 700, fontSize: 15.5 }}>{c.common}</span>
                            {i === 0 && <RiskPill risk={c.risk} />}
                          </div>
                          <div className="latin" style={{ fontSize: 13.5, marginTop: 1 }}>{c.name}</div>
                        </div>
                        <span className="mono" style={{ fontWeight: 800, fontSize: 16, fontFamily: 'var(--font-display)' }}>{c.confidence}%</span>
                      </div>
                      <div className="row" style={{ gap: 10, marginTop: 10 }}>
                        <div className="grow"><ConfidenceBar value={c.confidence} dim={!on && i !== 0} /></div>
                        {on && <Icon name="checkCircle" size={18} style={{ color: 'var(--positive)' }} />}
                      </div>
                      {on && <div style={{ fontSize: 12.5, color: 'var(--ink-deep)', marginTop: 8, fontWeight: 600 }}>↳ {c.action}</div>}
                    </button>
                  );
                })}
              </div>

              <button className="btn-ghost btn" style={{ marginTop: 12, fontSize: 14 }}>None of these — enter manually</button>

              <div style={{ marginTop: 18 }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Severity</div>
                <div className="segmented">
                  {['low','medium','high'].map(s => (
                    <button key={s} className={severity === s ? 'on' : ''} onClick={() => setSeverity(s)} style={{ textTransform: 'capitalize' }}>{s}</button>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary" style={{ marginTop: 20 }} disabled={selected === null}
                onClick={() => setPhase('voice')}>
                Confirm & continue <Icon name="arrowRight" size={18} />
              </button>
            </div>
          )}

          {phase === 'voice' && (
            <div className="fade-up">
              <span className="eyebrow">Step 2 of 2</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21, marginTop: 4 }}>Add a voice note</h3>
              <p style={{ color: 'var(--body)', fontSize: 14, marginTop: 4 }}>Optional — describe what you see. Max 30s.</p>

              {/* confirmed chip */}
              <div className="card-sage" style={{ marginTop: 16, padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Icon name="checkCircle" size={22} style={{ color: 'var(--positive)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{cands[selected].common}</div>
                  <div className="latin" style={{ fontSize: 12.5 }}>{cands[selected].name}</div>
                </div>
                <span className={'pill pill-' + severity}><span className="pdot"></span>{severity}</span>
              </div>

              <div style={{ marginTop: 22, textAlign: 'center' }}>
                {recState === 'idle' && (
                  <button onClick={() => { setRecState('recording'); setRecSecs(0); }}
                    style={{ width: 84, height: 84, borderRadius: '50%', border: 'none', background: 'var(--negative)', color: '#fff', cursor: 'pointer', display: 'grid', placeItems: 'center', margin: '0 auto' }}>
                    <Icon name="mic" size={30} stroke={2} />
                  </button>
                )}
                {recState === 'recording' && (
                  <div className="center-col" style={{ gap: 14 }}>
                    <button className="rec-ring" onClick={() => setRecState('recorded')}
                      style={{ width: 84, height: 84, borderRadius: '50%', border: 'none', background: 'var(--negative)', color: '#fff', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                      <span style={{ width: 26, height: 26, borderRadius: 6, background: '#fff' }}></span>
                    </button>
                    <span className="mono" style={{ color: 'var(--negative)', fontWeight: 700, fontSize: 18 }}>{fmt(recSecs)}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--mute)' }}>Tap to stop</span>
                  </div>
                )}
                {recState === 'recorded' && (
                  <div className="card-sage fade-up" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button style={{ width: 44, height: 44, flex: '0 0 44px', borderRadius: '50%', border: 'none', background: 'var(--primary)', color: 'var(--on-primary)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
                      <Icon name="play" size={18} fill="currentColor" stroke={0} />
                    </button>
                    <div className="wave grow">
                      {[8,16,11,22,14,26,18,30,20,12,24,16,28,14,20,10,22,16,12,18].map((h,i) => <i key={i} style={{ height: h }}></i>)}
                    </div>
                    <span className="mono" style={{ fontSize: 13, color: 'var(--body)', fontWeight: 600 }}>{fmt(recSecs)}</span>
                  </div>
                )}
                {recState === 'recorded' && (
                  <button className="btn-ghost btn" style={{ marginTop: 10, fontSize: 13 }} onClick={() => setRecState('idle')}>Re-record</button>
                )}
              </div>

              <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => onLogged(cands[selected], severity)}>
                {recState === 'recorded' ? 'Log & continue' : 'Skip — log & continue'} <Icon name="arrowRight" size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

Object.assign(window, { VigilMark, SignIn, AssignmentList, QRScan, LiveWalk, CameraCapture, PestSheet });
