import type { Detection, TreatmentLog, Zone } from '@vigil/types'

async function fetchHistory() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const [detectionsRes, zonesRes] = await Promise.all([
    fetch(`${base}/api/detections`, { cache: 'no-store' }),
    fetch(`${base}/api/zones`, { cache: 'no-store' }),
  ])
  const detections: Detection[] = detectionsRes.ok ? await detectionsRes.json() : []
  const zones: Zone[] = zonesRes.ok ? await zonesRes.json() : []
  return { detections, zones }
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

const SEVERITY_CLASS: Record<string, string> = {
  high: 'pill-high',
  medium: 'pill-med',
  low: 'pill-low',
}

export default async function HistoryPage() {
  const { detections, zones } = await fetchHistory()
  const zoneMap = Object.fromEntries(zones.map((z) => [z.id, z]))

  const sorted = [...detections].sort(
    (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()
  )

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Action History</div>
          <div className="page-sub">Audit log — all detections and treatment events</div>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="card">
          <div style={{ padding: '52px 0', textAlign: 'center' }}>
            <div style={{ fontSize: 30, marginBottom: 12 }}>🕐</div>
            <h3 style={{ marginBottom: 8 }}>No history yet</h3>
            <p style={{ color: 'var(--body)', fontSize: 14 }}>
              Detections and treatment logs will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Time</th>
                <th>Type</th>
                <th>Species / Pest</th>
                <th>Zone</th>
                <th>Severity</th>
                <th>Confidence</th>
                <th>Logged by</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((d, i) => {
                const zone = zoneMap[d.zone_id]
                return (
                  <tr key={d.id} className={i % 2 === 1 ? 'zebra' : ''}>
                    <td style={{ color: 'var(--mute)', whiteSpace: 'nowrap', fontSize: 12.5 }}>
                      {timeAgo(d.ts)}
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '3px 9px',
                          borderRadius: 99,
                          background: 'var(--canvas-soft)',
                          color: 'var(--body)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Detection
                      </span>
                    </td>
                    <td style={{ fontStyle: 'italic', fontWeight: 600 }}>{d.species}</td>
                    <td style={{ color: 'var(--body)' }}>
                      {zone?.label ?? d.zone_id}
                      {zone?.tag_code && (
                        <span
                          style={{
                            marginLeft: 8,
                            fontSize: 11,
                            fontFamily: 'monospace',
                            color: 'var(--mute)',
                          }}
                        >
                          {zone.tag_code}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`pill ${SEVERITY_CLASS[d.severity] ?? 'pill-neutral'}`}>
                        <span className="pdot" />
                        {d.severity}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 13 }}>
                      {Math.round(d.confidence * 100)}%
                    </td>
                    <td style={{ color: 'var(--body)', fontSize: 13 }}>{d.confirmed_by}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
