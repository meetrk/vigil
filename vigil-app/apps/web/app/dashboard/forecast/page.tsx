export default function ForecastPage() {
  const placeholders = [
    { species: 'Botrytis cinerea', zone: 'Row 12', eta: 0, r: 0.15, K: 10 },
    { species: 'Spider Mites', zone: 'Row 9', eta: 2, r: 0.20, K: 15 },
    { species: 'Aphids', zone: 'Row 4', eta: 3, r: 0.22, K: 8 },
    { species: 'Botrytis cinerea', zone: 'Row 1', eta: 5, r: 0.15, K: 10 },
    { species: 'Whitefly', zone: 'Row 3', eta: 7, r: 0.18, K: 12 },
  ]

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Forecast</div>
          <div className="page-sub">Logistic-growth model — days until economic threshold</div>
        </div>
        <button className="btn btn-secondary">Recompute</button>
      </div>

      <div className="fc-scroll">
        {placeholders.map((f, i) => (
          <div
            key={i}
            className="fc-card"
            style={{
              borderLeftColor:
                f.eta === 0
                  ? 'var(--negative)'
                  : f.eta <= 3
                  ? 'var(--warning-deep)'
                  : 'var(--positive)',
            }}
          >
            <div className="eyebrow">{f.zone}</div>
            <div className="fc-days">
              {f.eta === 0 ? (
                <>0<small> days</small></>
              ) : (
                <>{f.eta}<small> days</small></>
              )}
            </div>
            <div className="fc-u">until economic threshold</div>
            <div className="fc-sp">{f.species}</div>
            <div className="fc-meta">
              <div className="m">
                <span className="k">Growth rate (r)</span>
                <span className="v">{f.r}/day</span>
              </div>
              <div className="m">
                <span className="k">Threshold (K)</span>
                <span className="v">{f.K}</span>
              </div>
            </div>
            {f.eta === 0 && (
              <span className="pill pill-high" style={{ width: 'fit-content' }}>
                <span className="pdot" />
                Threshold exceeded
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
