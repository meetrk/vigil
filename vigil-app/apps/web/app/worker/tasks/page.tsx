export default function WorkerTasksPage() {
  const tasks = [
    {
      zone: 'Row 12',
      pest: 'Botrytis cinerea',
      product: 'Fungicide spray',
      by: 'Farm Leader',
      priority: 'urgent',
      status: 'pending',
    },
    {
      zone: 'Row 4',
      pest: 'Aphids',
      product: 'Insecticidal soap',
      by: 'Farm Leader',
      priority: 'normal',
      status: 'in_progress',
    },
  ]

  return (
    <div
      className="screen"
      style={{ background: 'var(--canvas-soft, #e8ebe6)' }}
    >
      <div className="screen-head">
        <div style={{ padding: '8px 20px 0' }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Assigned to you</div>
          <div className="largetitle">Tasks</div>
          <div className="subtitle">{tasks.length} active treatment tasks</div>
        </div>
      </div>

      <div className="scroll-body">
        <div className="stack">
          {tasks.map((t, i) => (
            <div key={i} className="card" style={{ padding: '18px 18px' }}>
              <div className="between" style={{ marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{t.zone}</div>
                <span className={`pill pill-${t.priority === 'urgent' ? 'urgent' : 'normal'}`}>
                  {t.priority}
                </span>
              </div>
              <div style={{ fontSize: 14, fontStyle: 'italic', marginBottom: 4 }}>{t.pest}</div>
              <div style={{ fontSize: 13, color: 'var(--body, #454745)', marginBottom: 10 }}>
                {t.product} · Assigned by {t.by}
              </div>
              <div className="between">
                <span className={`pill pill-${t.status === 'in_progress' ? 'progress' : 'normal'}`}>
                  {t.status.replace('_', ' ')}
                </span>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ width: 'auto' }}
                >
                  {t.status === 'pending' ? 'Start Task' : 'Log Treatment'}
                </button>
              </div>
            </div>
          ))}

          {tasks.length === 0 && (
            <div className="empty">
              <div className="emoji-frame">✓</div>
              <h3>All clear!</h3>
              <p>No tasks assigned right now. Check back later.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
