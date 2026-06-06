export default function FloorPlanPage() {
  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Floor Plan</div>
          <div className="page-sub">Greenhouse A · 12 zones</div>
        </div>
        <button className="btn btn-secondary">Upload New Plan</button>
      </div>

      <div className="card map-wrap" style={{ height: 520, position: 'relative' }}>
        <div className="map-grid-bg" />
        {/* Zone grid placeholder — 12 rows in 3 columns */}
        {Array.from({ length: 12 }, (_, i) => {
          const col = i % 3
          const row = Math.floor(i / 3)
          const x = 5 + col * 33
          const y = 5 + row * 22
          return (
            <div
              key={i}
              className="map-zone"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: '30%',
                height: '16%',
                background: 'rgba(159,232,112,0.08)',
              }}
            >
              <span className="zlabel">Row {i + 1}</span>
            </div>
          )
        })}
        <div className="map-legend">
          <div className="lg"><span className="sw" style={{ background: 'var(--map-red)' }} />High</div>
          <div className="lg"><span className="sw" style={{ background: 'var(--map-amber)' }} />Medium</div>
          <div className="lg"><span className="sw" style={{ background: 'var(--map-clear)' }} />Clear</div>
        </div>
      </div>
    </div>
  )
}
