export default function HistoryPage() {
  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Action History</div>
          <div className="page-sub">Audit log — all detections and treatment logs</div>
        </div>
      </div>

      <div className="card">
        <div className="empty">
          <div className="ic"><span style={{ fontSize: 30 }}>🕐</span></div>
          <h3>History view</h3>
          <p>Full detection and treatment audit log — connecting to API.</p>
        </div>
      </div>
    </div>
  )
}
