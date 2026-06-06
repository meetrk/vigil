export default function CampaignsPage() {
  const tasks = [
    { zone: 'Row 12', pest: 'Botrytis cinerea', product: 'Fungicide spray', worker: 'Anna K.', priority: 'urgent', status: 'pending' },
    { zone: 'Row 9', pest: 'Spider Mites', product: 'Biocontrol release', worker: 'Boris M.', priority: 'urgent', status: 'pending' },
    { zone: 'Row 4', pest: 'Aphids', product: 'Insecticidal soap', worker: 'Anna K.', priority: 'normal', status: 'in_progress' },
    { zone: 'Row 2', pest: 'Spider Mites', product: 'Sticky traps', worker: 'Boris M.', priority: 'normal', status: 'completed' },
  ]

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Campaigns</div>
          <div className="page-sub">Treatment tasks — assigned, in progress, completed</div>
        </div>
        <button className="btn btn-primary">+ New Task</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Zone</th>
              <th>Pest</th>
              <th>Treatment</th>
              <th>Assigned To</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t, i) => (
              <tr key={i} className="clickable">
                <td><strong>{t.zone}</strong></td>
                <td style={{ fontStyle: 'italic' }}>{t.pest}</td>
                <td>{t.product}</td>
                <td>{t.worker}</td>
                <td>
                  <span className={`pill pill-${t.priority === 'urgent' ? 'high' : 'neutral'}`}>
                    {t.priority}
                  </span>
                </td>
                <td>
                  <span
                    className={`pill ${
                      t.status === 'completed'
                        ? 'pill-low'
                        : t.status === 'in_progress'
                        ? 'pill-med'
                        : 'pill-neutral'
                    }`}
                  >
                    {t.status.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
