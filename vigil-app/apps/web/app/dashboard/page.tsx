export default function OverviewPage() {
  const stats = [
    {
      label: 'Total Detections',
      value: '15',
      delta: '+3 today',
      dir: 'up',
      icon: '🔍',
      iconBg: 'var(--risk-high-bg)',
    },
    {
      label: 'Active Hotspots',
      value: '4',
      delta: '+1 since yesterday',
      dir: 'up',
      icon: '⚠',
      iconBg: 'var(--risk-med-bg)',
    },
    {
      label: 'Tasks Pending',
      value: '2',
      delta: '2 urgent',
      dir: 'flat',
      icon: '✓',
      iconBg: 'var(--canvas-soft)',
    },
    {
      label: 'Rows Scouted Today',
      value: '8',
      delta: '/ 12 total',
      dir: 'down',
      icon: '🌿',
      iconBg: 'var(--risk-low-bg)',
    },
  ]

  const feed = [
    {
      species: 'Botrytis cinerea',
      zone: 'Row 12',
      worker: 'Boris M.',
      severity: 'high' as const,
      ago: '12 min ago',
    },
    {
      species: 'Spider Mites',
      zone: 'Row 9',
      worker: 'Anna K.',
      severity: 'high' as const,
      ago: '31 min ago',
    },
    {
      species: 'Aphids',
      zone: 'Row 4',
      worker: 'Anna K.',
      severity: 'high' as const,
      ago: '1 hr ago',
    },
    {
      species: 'Whitefly',
      zone: 'Row 3',
      worker: 'Boris M.',
      severity: 'medium' as const,
      ago: '2 hr ago',
    },
    {
      species: 'Botrytis cinerea',
      zone: 'Row 1',
      worker: 'Anna K.',
      severity: 'medium' as const,
      ago: '3 hr ago',
    },
  ]

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Overview</div>
          <div className="page-sub">
            Greenhouse A — live pest detection summary
          </div>
        </div>
        <button className="btn btn-primary">
          + Assign Task
        </button>
      </div>

      {/* Stat cards */}
      <div className="stat-row" style={{ marginBottom: 24 }}>
        {stats.map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="label">{s.label}</div>
            <div
              className="icon"
              style={{ background: s.iconBg }}
            >
              <span style={{ fontSize: 16 }}>{s.icon}</span>
            </div>
            <div className="value">{s.value}</div>
            <div
              className={`delta delta-${s.dir === 'up' ? 'up' : s.dir === 'down' ? 'down' : 'flat'}`}
            >
              {s.delta}
            </div>
          </div>
        ))}
      </div>

      {/* Live feed */}
      <div className="card" style={{ padding: 22 }}>
        <div className="sec-head" style={{ marginBottom: 16 }}>
          <div>
            <div className="sec-title">Live Detection Feed</div>
            <div className="sec-sub">Last hour — connecting to API</div>
          </div>
          <span className="badge-live">
            <span className="dot" />
            Live
          </span>
        </div>
        <div className="feed">
          {feed.map((item, i) => (
            <div key={i} className="feed-item">
              <div className="feed-top">
                <span
                  className={`pill pill-${item.severity}`}
                >
                  <span className="pdot" />
                  {item.severity}
                </span>
                <span className="feed-species">{item.species}</span>
              </div>
              <div className="feed-meta">
                <span>{item.zone}</span>
                <span className="sep" />
                <span>{item.ago}</span>
              </div>
              <div className="feed-worker">
                <span className="mini-avatar">
                  {item.worker.split(' ').map((n) => n[0]).join('')}
                </span>
                {item.worker}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
