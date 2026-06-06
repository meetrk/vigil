export default function SettingsPage() {
  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Settings</div>
          <div className="page-sub">Farm configuration</div>
        </div>
      </div>

      <div className="card" style={{ padding: 28, maxWidth: 560 }}>
        <div className="sec-title" style={{ marginBottom: 20 }}>Farm Details</div>

        <div className="field" style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>Farm Name</label>
          <input
            className="input"
            defaultValue="Greenhouse Demo Farm"
            readOnly
            style={{ marginTop: 6 }}
          />
        </div>

        <div className="field" style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>Active Greenhouse</label>
          <input
            className="input"
            defaultValue="Greenhouse A"
            readOnly
            style={{ marginTop: 6 }}
          />
        </div>

        <div className="field">
          <label style={{ fontSize: 13, fontWeight: 600 }}>Workers</label>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Anna K. — Worker', 'Boris M. — Worker'].map((w) => (
              <div
                key={w}
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 20 }}>👤</span>
                {w}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
