/* ============================================================
   VIGIL — shared UI: icons + small components
   ============================================================ */

// Minimal stroke icon set (1.75 stroke, inherits currentColor)
const IconPaths = {
  leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z M2 21c0-3 1.85-5.36 5.08-6',
  check: 'M20 6 9 17l-5-5',
  checkCircle: 'M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4 12 14.01l-3-3',
  scan: 'M3 7V5a2 2 0 0 1 2-2h2 M17 3h2a2 2 0 0 1 2 2v2 M21 17v2a2 2 0 0 1-2 2h-2 M7 21H5a2 2 0 0 1-2-2v-2 M7 12h10',
  qr: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M20 14h1 M14 20h3 M20 17v4',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3',
  gallery: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z M21 15l-5-5L5 21',
  flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z M4 22v-7',
  chevronLeft: 'M15 18l-6-6 6-6',
  chevronRight: 'M9 18l6-6-6-6',
  arrowRight: 'M5 12h14 M12 5l7 7-7 7',
  pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  ruler: 'M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0l-4.6-4.6a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4Z M14.5 5.5l2 2 M11.5 8.5l1.5 1.5 M8.5 11.5l2 2 M5.5 14.5l1.5 1.5',
  sprout: 'M7 20h10 M12 20V9 M12 9C12 5 9 4 5 4c0 4 3 5 7 5Z M12 11c0-3 2.5-4 6-4 0 3.5-2.5 4-6 4Z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 6v6l4 2',
  person: 'M20 21a8 8 0 0 0-16 0 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  pillIcon: 'M10.5 20.5 3.5 13.5a5 5 0 0 1 7-7l7 7a5 5 0 0 1-7 7Z M8.5 8.5l7 7',
  bug: 'M8 2l1.5 1.5 M16 2l-1.5 1.5 M12 20a6 6 0 0 0 6-6v-3a6 6 0 0 0-12 0v3a6 6 0 0 0 6 6Z M12 8v12 M6 11H3 M21 11h-3 M6.5 16l-3 1.5 M17.5 16l3 1.5 M6.5 7 4 5.5 M17.5 7 20 5.5',
  x: 'M18 6 6 18 M6 6l12 12',
  play: 'M7 4v16l13-8z',
  refresh: 'M3 12a9 9 0 0 1 15-6.7L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-15 6.7L3 16 M3 21v-5h5',
  plus: 'M12 5v14 M5 12h14',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z M21 21l-4.3-4.3',
  alert: 'M12 9v4 M12 17h.01 M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
  wifiOff: 'M2 8.8a16 16 0 0 1 4-2.4 M22 8.8a16 16 0 0 0-6.4-3.3 M8.5 12.5a8 8 0 0 1 7 0 M12 19.5h.01 M2 2l20 20',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z',
  lock: 'M5 11h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z M8 11V7a4 4 0 0 1 8 0v4',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  zap: 'M13 2 3 14h7l-1 8 10-12h-7z',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.9A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.1Z',
};

function Icon({ name, size = 20, stroke = 1.75, fill = 'none', style, className }) {
  const d = IconPaths[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}
         stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
         style={style} className={className} aria-hidden="true">
      {d.split(' M').map((seg, i) => <path key={i} d={(i === 0 ? seg : 'M' + seg)} />)}
    </svg>
  );
}

function StatusBar({ dark }) {
  return (
    <div className={'statusbar' + (dark ? ' on-dark' : '')}>
      <span className="time mono">9:41</span>
      <span className="indicators">
        {/* cellular */}
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="7" width="3" height="5" rx="1"/><rect x="5" y="4.5" width="3" height="7.5" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        {/* wifi */}
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><path d="M8.5 2.2c2.7 0 5.2 1 7 2.8l-1.5 1.6A7.6 7.6 0 0 0 8.5 4.4 7.6 7.6 0 0 0 3 6.6L1.5 5A10 10 0 0 1 8.5 2.2Z"/><path d="M8.5 6.1c1.6 0 3.1.6 4.2 1.7l-1.6 1.6a4 4 0 0 0-5.2 0L4.3 7.8A6 6 0 0 1 8.5 6.1Z"/><circle cx="8.5" cy="10.4" r="1.4"/></svg>
        {/* battery */}
        <svg width="26" height="13" viewBox="0 0 26 13" fill="none"><rect x="0.5" y="0.5" width="22" height="12" rx="3.2" stroke="currentColor" opacity="0.4"/><rect x="2.2" y="2.2" width="16" height="8.6" rx="1.8" fill="currentColor"/><path d="M24 4.3v4.4c1-.4 1-3.9 0-4.4Z" fill="currentColor" opacity="0.5"/></svg>
      </span>
    </div>
  );
}

function HomeIndicator({ dark }) {
  return <div style={{ height: 0 }} />; // handled by tab bar padding
}

function RiskPill({ risk, label }) {
  const map = { high: 'pill-high', medium: 'pill-medium', low: 'pill-low' };
  const text = label || ({ high: 'High', medium: 'Medium', low: 'Low' }[risk]);
  return <span className={'pill ' + map[risk]}><span className="pdot"></span>{text}</span>;
}

function ConfidenceBar({ value, dim }) {
  return <div className={'confbar' + (dim ? ' dim' : '')}><i style={{ width: value + '%' }}></i></div>;
}

function Meta({ icon, children }) {
  return <div className="meta"><Icon name={icon} size={15} />{children}</div>;
}

// expose
Object.assign(window, { Icon, StatusBar, HomeIndicator, RiskPill, ConfidenceBar, Meta });
