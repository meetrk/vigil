/* ============================================================
   VIGIL — Scout flow screens + Sign-In
   ============================================================ */

/* Brand mark — simple leaf/eye hybrid (almond + pupil) */
function Logo({ size = 40, color = 'var(--ink)', accent = 'var(--primary)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <path d="M4 24C12 14 36 14 44 24C36 34 12 34 4 24Z" fill={accent} />
      <path d="M4 24C12 14 36 14 44 24C36 34 12 34 4 24Z" stroke={color} strokeWidth="2.4" strokeLinejoin="round"/>
      <circle cx="24" cy="24" r="6.5" fill={color} />
      <circle cx="26" cy="22" r="2" fill={accent} />
    </svg>
  );
}

/* ---------------- Sign-In ---------------- */
function SignIn({ onSignIn }) {
  const { worker } = window.VIGIL;
  return (
    <div className="screen" style={{ background: 'var(--canvas-soft)' }}>
      <div className="scroll" style={{ display: 'flex', flexDirection: 'column', padding: '4px 24px 24px' }}>
        <div style={{ position: 'relative', borderRadius: 'var(--r-xl)', overflow: 'hidden', height: 340, flex: '0 0 auto' }}>
          <image-slot id="signin-hero" style={{ width: '100%', height: '100%' }} shape="rect"
            src="" placeholder="Drop greenhouse photo"></image-slot>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,13,10,0) 35%, rgba(7,13,10,0.82) 100%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', left: 22, bottom: 20, display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'none' }}>
            <Logo size={34} color="#0e0f0c" />
            <span className="t-display" style={{ color: '#fff', fontSize: 30 }}>Vigil</span>
          </div>
        </div>

        <div style={{ marginTop: 28 }}>
          <h1 className="t-display" style={{ fontSize: 38, margin: 0, color: 'var(--ink)' }}>Scout.<br/>Track. Treat.</h1>
          <p style={{ color: 'var(--body)', fontSize: 16, lineHeight: 1.5, margin: '12px 0 0' }}>
            Walk the rows, log what you find, close the loop on every treatment.
          </p>
        </div>

        <div style={{ marginTop: 26 }}>
          <label className="t-eyebrow" style={{ display: 'block', marginBottom: 8 }}>Work email</label>
          <input className="vinput" defaultValue="lukas.weber@hofgut-rheinaue.de"
            style={{
              width: '100%', fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--ink)',
              background: 'var(--canvas)', border: '1.5px solid var(--ink)', borderRadius: 'var(--r-md)',
              padding: '14px 16px',
            }} readOnly />
        </div>

        <button className="btn btn--primary btn--block" style={{ marginTop: 14 }} onClick={onSignIn}>
          Continue {Ic.arrowR({})}
        </button>
        <p className="t-mono" style={{ textAlign: 'center', color: 'var(--mute)', fontSize: 12, marginTop: 16 }}>
          Secured by Clerk · {worker.name}
        </p>
      </div>
      <HomeBar />
    </div>
  );
}

/* ---------------- Assignment List ---------------- */
function AssignmentCard({ a, onStart }) {
  if (a.done) {
    return (
      <div className="card" style={{ padding: 18, opacity: 0.62, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 38, height: 38, borderRadius: 9999, background: 'var(--primary-pale)', color: 'var(--positive-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
          {Ic.check({})}
        </div>
        <div style={{ flex: 1 }}>
          <div className="t-display" style={{ fontSize: 19 }}>{a.row}</div>
          <div style={{ fontSize: 13, color: 'var(--mute)' }}>{a.crop} · {a.section}</div>
        </div>
        <span className="t-eyebrow" style={{ color: 'var(--positive-deep)' }}>Scouted</span>
      </div>
    );
  }
  return (
    <div className="card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <RiskPill risk={a.risk} />
        <span className="t-mono" style={{ fontSize: 13, color: 'var(--mute)' }}>risk {a.score}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 12 }}>
        <h3 className="t-display" style={{ fontSize: 27, margin: 0 }}>{a.row}</h3>
        <span style={{ fontSize: 14, color: 'var(--body)' }}>{a.crop} · {a.section}</span>
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 14, color: 'var(--body)', fontSize: 13.5 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: a.detections ? 'var(--negative)' : 'var(--mute)' }}>{Ic.bug({})}</span>
          {a.detections ? `${a.detections} this week` : 'No detections'}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--mute)' }}>
          {Ic.ruler({})} ~{a.walk}m
        </span>
      </div>
      <button className="btn btn--primary btn--block" style={{ marginTop: 16 }} onClick={() => onStart(a)}>
        Start scouting {Ic.arrowR({})}
      </button>
    </div>
  );
}

function AssignmentList({ onStart }) {
  const { farm, worker, assignments } = window.VIGIL;
  const pending = assignments.filter(a => !a.done).length;
  return (
    <div className="screen">
      <div className="appbar" style={{ paddingTop: 10, paddingBottom: 4, justifyContent: 'space-between' }}>
        <div>
          <div className="t-eyebrow">{farm.date}</div>
        </div>
        <div style={{ width: 38, height: 38, borderRadius: 9999, background: 'var(--ink)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>
          {worker.initials}
        </div>
      </div>
      <div className="scroll" style={{ padding: '0 20px 24px' }}>
        <h1 className="t-display" style={{ fontSize: 34, margin: '4px 0 6px' }}>Today's<br/>scouting</h1>
        <p style={{ color: 'var(--body)', fontSize: 15, margin: '0 0 4px' }}>
          {farm.name} · {farm.greenhouse}
        </p>

        <div style={{ display: 'flex', gap: 12, margin: '18px 0 20px' }}>
          <div className="card" style={{ flex: 1, padding: '16px 18px', background: 'var(--ink)' }}>
            <div className="t-display" style={{ fontSize: 32, color: 'var(--primary)' }}>{pending}</div>
            <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>rows to walk</div>
          </div>
          <div className="card" style={{ flex: 1, padding: '16px 18px', background: 'var(--primary-pale)' }}>
            <div className="t-display" style={{ fontSize: 32, color: 'var(--ink-deep)' }}>6</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-deep)', marginTop: 2 }}>open detections</div>
          </div>
        </div>

        <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {assignments.map(a => <AssignmentCard key={a.id} a={a} onStart={onStart} />)}
        </div>
      </div>
    </div>
  );
}

/* ---------------- QR Scan ---------------- */
function QRScan({ zone, onScanned, onManual, onBack }) {
  return (
    <div className="darkscreen">
      <StatusBar dark />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px' }}>
        <button className="iconbtn" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', boxShadow: 'none' }} onClick={onBack}>
          {Ic.chevL({})}
        </button>
        <div>
          <div style={{ color: '#fff', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>Scanning {zone.row}</div>
          <div style={{ color: 'var(--primary)', fontSize: 13 }} className="t-mono">{zone.tag}</div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <button onClick={onScanned} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <div className="scan-frame" style={{ background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* faux QR */}
            <svg width="150" height="150" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="#fff"/>
              <g fill="#0e0f0c">
                <rect x="6" y="6" width="22" height="22"/><rect x="12" y="12" width="10" height="10" fill="#fff"/>
                <rect x="72" y="6" width="22" height="22"/><rect x="78" y="12" width="10" height="10" fill="#fff"/>
                <rect x="6" y="72" width="22" height="22"/><rect x="12" y="78" width="10" height="10" fill="#fff"/>
                <rect x="36" y="6" width="6" height="6"/><rect x="48" y="6" width="6" height="6"/><rect x="60" y="12" width="6" height="6"/>
                <rect x="36" y="18" width="6" height="6"/><rect x="54" y="24" width="6" height="6"/><rect x="66" y="30" width="6" height="6"/>
                <rect x="6" y="36" width="6" height="6"/><rect x="18" y="42" width="6" height="6"/><rect x="30" y="36" width="6" height="6"/>
                <rect x="42" y="42" width="6" height="6"/><rect x="54" y="48" width="6" height="6"/><rect x="72" y="42" width="6" height="6"/>
                <rect x="84" y="48" width="6" height="6"/><rect x="36" y="54" width="6" height="6"/><rect x="48" y="60" width="6" height="6"/>
                <rect x="60" y="54" width="6" height="6"/><rect x="78" y="60" width="6" height="6"/><rect x="90" y="66" width="6" height="6"/>
                <rect x="36" y="72" width="6" height="6"/><rect x="48" y="78" width="6" height="6"/><rect x="60" y="72" width="6" height="6"/>
                <rect x="72" y="78" width="6" height="6"/><rect x="84" y="84" width="6" height="6"/><rect x="36" y="90" width="6" height="6"/>
              </g>
            </svg>
            <div className="scan-corner tl" /><div className="scan-corner tr" />
            <div className="scan-corner bl" /><div className="scan-corner br" />
            <div className="scan-line" />
          </div>
        </button>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, marginTop: 24 }} className="t-mono">Tap the code to scan · demo</p>
      </div>

      <div style={{ background: 'var(--canvas)', borderRadius: 'var(--r-xl) var(--r-xl) 0 0', padding: '24px 24px 20px' }}>
        <p style={{ textAlign: 'center', color: 'var(--body)', fontSize: 15, margin: '0 0 14px' }}>
          Point at the QR code on the row pole
        </p>
        <button className="btn btn--secondary btn--block" onClick={onManual}>Enter manually</button>
        <HomeBar />
      </div>
    </div>
  );
}

/* ---------------- Manual entry sheet ---------------- */
function ManualEntry({ zone, onConfirm, onClose }) {
  const [val, setVal] = React.useState(zone.row.replace(/\D/g, ''));
  const keys = ['1','2','3','4','5','6','7','8','9','','0','del'];
  return (
    <div className="overlay-root">
      <div className="scrim" onClick={onClose} />
      <div className="sheet" style={{ padding: '0 24px 20px' }}>
        <div className="sheet__handle" />
        <h2 className="t-display" style={{ fontSize: 22, margin: '12px 0 2px' }}>Enter row number</h2>
        <p style={{ color: 'var(--mute)', fontSize: 14, margin: '0 0 16px' }}>Type the number on the row pole tag.</p>
        <div style={{ background: 'var(--canvas-soft)', borderRadius: 'var(--r-md)', padding: '18px 0', textAlign: 'center', marginBottom: 16 }}>
          <span className="t-display t-mono" style={{ fontSize: 40, letterSpacing: 2 }}>{val ? `Row ${val}` : 'Row —'}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {keys.map((k, i) => k === '' ? <div key={i} /> : (
            <button key={i} onClick={() => setVal(v => k === 'del' ? v.slice(0, -1) : (v.length < 3 ? v + k : v))}
              style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, padding: '14px 0', borderRadius: 'var(--r-md)', border: 'none', background: k === 'del' ? 'transparent' : 'var(--canvas)', color: 'var(--ink)', cursor: 'pointer', boxShadow: k === 'del' ? 'none' : 'var(--shadow-card)' }}>
              {k === 'del' ? '⌫' : k}
            </button>
          ))}
        </div>
        <button className="btn btn--primary btn--block" style={{ marginTop: 16 }} disabled={!val} onClick={() => onConfirm(val)}>
          Confirm row
        </button>
      </div>
    </div>
  );
}

/* ---------------- Live Walk ---------------- */
function LiveWalk({ zone, progress, detections, walked, plants, onCamera, onFlag, onVoice, onBack }) {
  // build the lane of plant dots
  const dots = Array.from({ length: 24 });
  const posIndex = Math.round((progress / 100) * (dots.length - 1));
  return (
    <div className="screen">
      <div className="appbar" style={{ paddingTop: 10, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="iconbtn" onClick={onBack}>{Ic.chevL({})}</button>
          <div>
            <div className="t-display" style={{ fontSize: 19 }}>{zone.row}</div>
            <div style={{ fontSize: 12.5, color: 'var(--mute)' }}>{zone.crop} · {zone.section}</div>
          </div>
        </div>
        <button className="iconbtn" onClick={onFlag} title="Flag without photo">{Ic.flag({})}</button>
      </div>

      <div className="scroll" style={{ padding: '0 20px 16px', display: 'flex', flexDirection: 'column' }}>
        {/* dark row-lane map card */}
        <div style={{ background: 'var(--ink)', borderRadius: 'var(--r-xl)', padding: '20px 20px 22px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="t-eyebrow" style={{ color: 'rgba(255,255,255,0.5)' }}>Row progress</span>
            <span className="t-display" style={{ color: 'var(--primary)', fontSize: 26 }}>{progress}%</span>
          </div>
          <div className="track" style={{ marginTop: 10 }}>
            <div className="track__fill" style={{ width: `${progress}%` }} />
          </div>
          {/* lane */}
          <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
            {dots.map((_, i) => {
              const det = detections.find(d => d.pos === i);
              const here = i === posIndex;
              const passed = i <= posIndex;
              return (
                <div key={i} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {det && (
                    <div style={{ position: 'absolute', top: -16, width: 9, height: 9, borderRadius: 9999,
                      background: det.risk === 'high' ? 'var(--negative)' : det.risk === 'med' ? 'var(--warning)' : 'var(--primary)' }} />
                  )}
                  <div style={{
                    width: here ? 12 : 6, height: here ? 12 : 6, borderRadius: 9999,
                    background: here ? 'var(--primary)' : passed ? 'rgba(159,232,112,0.5)' : 'rgba(255,255,255,0.18)',
                    boxShadow: here ? '0 0 10px 2px rgba(159,232,112,0.7)' : 'none', transition: 'all .3s ease'
                  }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span className="t-mono" style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>ENTRANCE</span>
            <span className="t-mono" style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>END · {zone.tag.split('-').pop()}</span>
          </div>
        </div>

        {/* stats strip */}
        <div style={{ display: 'flex', marginTop: 14, gap: 10 }}>
          {[
            { ic: Ic.pin, v: zone.row, l: 'location' },
            { ic: Ic.ruler, v: `${walked}m`, l: 'walked' },
            { ic: Ic.sprout, v: plants, l: 'plants checked' },
          ].map((s, i) => (
            <div key={i} className="card" style={{ flex: 1, padding: '14px 12px', textAlign: 'center' }}>
              <div style={{ color: 'var(--positive)', display: 'flex', justifyContent: 'center', marginBottom: 4 }}>{s.ic({})}</div>
              <div className="t-display" style={{ fontSize: 17 }}>{s.v}</div>
              <div style={{ fontSize: 11, color: 'var(--mute)', marginTop: 1 }}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* logged this walk */}
        <div style={{ marginTop: 20 }}>
          <span className="t-eyebrow">Logged this walk · {detections.length}</span>
          {detections.length === 0 ? (
            <div className="card" style={{ padding: 18, marginTop: 10, textAlign: 'center', color: 'var(--mute)', fontSize: 14 }}>
              Nothing logged yet. Spot something? Tap the camera.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
              {detections.map((d, i) => (
                <div key={i} className="card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <RiskPill risk={d.risk}>{riskLabel[d.risk]}</RiskPill>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 600 }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--mute)', fontStyle: 'italic' }}>{d.latin}</div>
                  </div>
                  <span className="t-mono" style={{ fontSize: 13, color: 'var(--body)' }}>{d.confidence}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* bottom control bar */}
      <div style={{ background: 'var(--canvas)', borderRadius: 'var(--r-xl) var(--r-xl) 0 0', boxShadow: '0 -6px 24px rgba(14,15,12,0.08)', padding: '16px 30px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button className="iconbtn" style={{ width: 52, height: 52 }} onClick={onVoice} title="Voice note">{Ic.gallery({})}</button>
          <button onClick={onCamera} style={{ width: 76, height: 76, borderRadius: 9999, background: 'var(--primary)', color: 'var(--ink)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(159,232,112,0.5)' }}>
            {Ic.camera({})}
          </button>
          <button className="iconbtn" style={{ width: 52, height: 52 }} onClick={onVoice} title="Quick voice note">{Ic.mic({})}</button>
        </div>
        <HomeBar />
      </div>
    </div>
  );
}

/* ---------------- Camera Capture ---------------- */
function CameraCapture({ onUse, onClose }) {
  const [shot, setShot] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState(false);
  const capture = () => setShot(true);
  const use = () => {
    setAnalyzing(true);
    setTimeout(() => { onUse(); }, 1300);
  };
  return (
    <div className="darkscreen" style={{ zIndex: 85 }}>
      <StatusBar dark />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 18px' }}>
        <button className="iconbtn" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', boxShadow: 'none' }} onClick={onClose}>{Ic.x({})}</button>
        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 600 }}>{shot ? 'Review' : 'Frame the affected area'}</span>
        <div style={{ width: 40 }} />
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px' }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
          <image-slot id="detect-photo" style={{ width: '100%', height: '100%' }} shape="rect"
            placeholder="Drop pest / leaf photo"></image-slot>
          {!shot && (
            <>
              <div className="scan-corner tl" style={{ margin: 14 }} />
              <div className="scan-corner tr" style={{ margin: 14 }} />
              <div className="scan-corner bl" style={{ margin: 14 }} />
              <div className="scan-corner br" style={{ margin: 14 }} />
            </>
          )}
          {analyzing && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(7,13,10,0.72)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, border: '3px solid rgba(159,232,112,0.25)', borderTopColor: 'var(--primary)', borderRadius: 9999, animation: 'spin 0.8s linear infinite' }} />
              <span style={{ color: '#fff', fontSize: 15, fontWeight: 600 }}>Analyzing on-device…</span>
              <span className="t-mono" style={{ color: 'var(--primary)', fontSize: 12 }}>Core ML · MobileNetV2</span>
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: '0 24px 20px' }}>
        {!shot ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button onClick={capture} style={{ width: 78, height: 78, borderRadius: 9999, background: '#fff', border: '5px solid rgba(255,255,255,0.35)', cursor: 'pointer' }} />
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn--block" style={{ flex: 1, background: 'rgba(255,255,255,0.12)', color: '#fff' }} onClick={() => setShot(false)} disabled={analyzing}>Retake</button>
            <button className="btn btn--primary btn--block" style={{ flex: 2 }} onClick={use} disabled={analyzing}>Use photo {Ic.arrowR({})}</button>
          </div>
        )}
        <HomeBar light />
      </div>
    </div>
  );
}

Object.assign(window, { Logo, SignIn, AssignmentList, QRScan, ManualEntry, LiveWalk, CameraCapture });
