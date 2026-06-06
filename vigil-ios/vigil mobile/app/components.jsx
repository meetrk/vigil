/* ============================================================
   VIGIL — shared components & icons
   ============================================================ */

/* ---- Icons (simple stroke UI icons) ---- */
const Ic = {
  leaf: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M5 19c0-7 5-13 14-14 0 9-5 14-14 14Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
      <path d="M5 19c3-4 6-6 10-7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
  ),
  check: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M4 12.5 9.5 18 20 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  checkCircle: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M8 12.2 11 15l5-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  chevL: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M15 5 8 12l7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  chevR: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  arrowR: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M4 12h15m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  qr: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      <rect x="8" y="8" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.6"/>
    </svg>
  ),
  camera: (p) => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2L8 5h8l1.5 2h2A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
      <circle cx="12" cy="12.5" r="3.4" stroke="currentColor" strokeWidth="1.7"/>
    </svg>
  ),
  mic: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
  ),
  gallery: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.7"/>
      <circle cx="8.5" cy="10" r="1.6" stroke="currentColor" strokeWidth="1.5"/>
      <path d="m4 17 5-4 4 3 3-2 4 3" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
  ),
  flag: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M6 21V4m0 1h11l-2 4 2 4H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  clipboard: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <rect x="5" y="5" width="14" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M9 5a3 3 0 0 1 6 0M9 12h6M9 16h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
  ),
  pin: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
      <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6"/>
    </svg>
  ),
  ruler: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <rect x="3" y="8" width="18" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M7 8v3M11 8v4M15 8v3M19 8v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  sprout: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M12 21v-9m0 0C12 8 9 6 4 6c0 5 3 6 8 6Zm0 1c0-4 3-6 8-6 0 5-3 6-8 6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
    </svg>
  ),
  clock: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  user: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  ),
  spray: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M9 8h5v12a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M9 8V5h5M17 5v.01M19 7v.01M17 9v.01M19 11v.01M14 5h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  ),
  bug: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <rect x="7" y="8" width="10" height="11" rx="5" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M9 7a3 3 0 0 1 6 0M4 11h3M17 11h3M4 16h3M17 16h3M12 8v11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  play: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/>
    </svg>
  ),
  plus: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  x: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  bolt: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" {...p}>
      <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="currentColor"/>
    </svg>
  ),
};

const riskLabel = { high: 'High', med: 'Med', low: 'Low' };

function RiskPill({ risk, children }) {
  const cls = risk === 'high' ? 'pill--high' : risk === 'med' ? 'pill--med' : 'pill--low';
  return (
    <span className={`pill ${cls}`}>
      <span className="dot" />
      {children || riskLabel[risk] + ' risk'}
    </span>
  );
}

/* ---- iOS status bar ---- */
function StatusBar({ dark }) {
  return (
    <div className={`statusbar ${dark ? 'is-dark' : ''}`}>
      <span className="statusbar__time">9:41</span>
      <span className="statusbar__icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="none">
          <rect x="0" y="7" width="3" height="5" rx="1" fill="currentColor"/>
          <rect x="5" y="4.5" width="3" height="7.5" rx="1" fill="currentColor"/>
          <rect x="10" y="2" width="3" height="10" rx="1" fill="currentColor"/>
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/>
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
          <path d="M8.5 2.4c2.2 0 4.2.8 5.7 2.2l1.3-1.4A10 10 0 0 0 8.5.6 10 10 0 0 0 1 3.2l1.3 1.4A8 8 0 0 1 8.5 2.4Z" fill="currentColor"/>
          <path d="M8.5 6c1.2 0 2.3.5 3.1 1.2l1.3-1.4A7 7 0 0 0 8.5 4a7 7 0 0 0-4.4 1.8l1.3 1.4A4.7 4.7 0 0 1 8.5 6Z" fill="currentColor"/>
          <path d="M8.5 9.6 10.4 7.6A3 3 0 0 0 8.5 7a3 3 0 0 0-1.9.6L8.5 9.6Z" fill="currentColor"/>
        </svg>
        <svg width="26" height="13" viewBox="0 0 26 13" fill="none">
          <rect x="0.5" y="1" width="21" height="11" rx="3" stroke="currentColor" strokeOpacity="0.5" fill="none"/>
          <rect x="2" y="2.5" width="17" height="8" rx="1.5" fill="currentColor"/>
          <rect x="23" y="4" width="2" height="5" rx="1" fill="currentColor" fillOpacity="0.5"/>
        </svg>
      </span>
    </div>
  );
}

/* ---- Bottom tab bar ---- */
function TabBar({ tab, onTab }) {
  return (
    <div className="tabbar">
      <div style={{ display: 'flex', width: '100%' }}>
        <button className={`tabbar__btn ${tab === 'scout' ? 'is-active' : ''}`} onClick={() => onTab('scout')}>
          {Ic.leaf({ })}
          <span>Scout</span>
        </button>
        <button className={`tabbar__btn ${tab === 'tasks' ? 'is-active' : ''}`} onClick={() => onTab('tasks')}>
          {Ic.clipboard({ })}
          <span>Tasks</span>
        </button>
      </div>
    </div>
  );
}

function HomeBar({ light }) {
  return <div className={`home-indicator ${light ? 'is-light' : ''}`} />;
}

Object.assign(window, { Ic, RiskPill, StatusBar, TabBar, HomeBar, riskLabel });
