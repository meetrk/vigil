export default function WorkerScoutPage() {
  const assignments = [
    { row: 'Row 1', section: 'Section A', risk: 'high', tag: 'VIGIL-ROW-01' },
    { row: 'Row 9', section: 'Section C', risk: 'high', tag: 'VIGIL-ROW-09' },
    { row: 'Row 12', section: 'Section D', risk: 'high', tag: 'VIGIL-ROW-12' },
    { row: 'Row 4', section: 'Section B', risk: 'medium', tag: 'VIGIL-ROW-04' },
    { row: 'Row 6', section: 'Section B', risk: 'medium', tag: 'VIGIL-ROW-06' },
  ]

  return (
    <div
      className="screen"
      style={{ background: 'var(--canvas-soft, #e8ebe6)' }}
    >
      <div className="screen-head">
        <div style={{ padding: '8px 20px 0' }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Today&apos;s Assignments</div>
          <div className="largetitle">Scout</div>
          <div className="subtitle">Sorted by risk score</div>
        </div>
      </div>

      <div className="scroll-body">
        <div className="stack">
          {assignments.map((a, i) => (
            <div key={i} className="card" style={{ padding: '16px 18px' }}>
              <div className="between">
                <div className="row" style={{ gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background:
                        a.risk === 'high'
                          ? 'var(--negative-pale, #fbe0e0)'
                          : 'var(--warning-pale, #fbeec2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                    }}
                  >
                    🌿
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{a.row}</div>
                    <div style={{ fontSize: 13, color: 'var(--body, #454745)', marginTop: 2 }}>
                      {a.section} · {a.tag}
                    </div>
                  </div>
                </div>
                <span
                  className={`pill pill-${a.risk}`}
                >
                  <span className="pdot" />
                  {a.risk}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
