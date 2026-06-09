'use client'

import { useState } from 'react'
import { Icon } from './icons'
import { RiskPill } from './RiskPill'
import type { TreatmentTask, Zone } from '@vigil/types'

interface TaskDetailScreenProps {
  task: TreatmentTask
  zone: Zone | undefined
  zones: Zone[]
  onBack: () => void
  onStarted: (task: TreatmentTask) => void
  onLogTreatment: (task: TreatmentTask) => void
}

function ZoneMiniMap({ zones, targetId }: { zones: Zone[]; targetId: string }) {
  if (!zones.length) return null
  const PAD = 3
  const minX = Math.max(0, Math.min(...zones.map((z) => z.x)) - PAD)
  const minY = Math.max(0, Math.min(...zones.map((z) => z.y)) - PAD)
  const maxX = Math.max(...zones.map((z) => z.x + z.w)) + PAD
  const maxY = Math.max(...zones.map((z) => z.y + z.h)) + PAD
  const spanW = maxX - minX
  const spanH = maxY - minY
  return (
    <svg
      viewBox={`${minX} ${minY} ${spanW} ${spanH}`}
      style={{ width: '100%', borderRadius: 12, display: 'block' }}
      aria-hidden="true"
    >
      <rect x={minX} y={minY} width={spanW} height={spanH} fill="#e8ebe6" rx={2} />
      {zones.map((z) => {
        const isTarget = z.id === targetId
        return (
          <g key={z.id}>
            <rect
              x={z.x} y={z.y} width={z.w} height={z.h}
              rx={1}
              fill={isTarget ? '#9fe870' : '#d0d6cc'}
              stroke={isTarget ? '#2ead4b' : 'transparent'}
              strokeWidth={0.6}
            />
            {isTarget && (
              <text
                x={z.x + z.w / 2}
                y={z.y + z.h / 2 + 1.8}
                textAnchor="middle"
                fontSize={3.2}
                fontWeight="700"
                fill="#163300"
              >
                {z.label}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function TaskDetailScreen({
  task,
  zone,
  zones,
  onBack,
  onStarted,
  onLogTreatment,
}: TaskDetailScreenProps) {
  const [starting, setStarting] = useState(false)

  async function handleStart() {
    setStarting(true)
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'in_progress' }),
      })
      onStarted({ ...task, status: 'in_progress' })
    } finally {
      setStarting(false)
    }
  }

  const done = task.status === 'completed'
  const inProgress = task.status === 'in_progress'

  return (
    <div className="screen push-enter" style={{ background: 'var(--canvas-soft)' }}>
      {/* Nav */}
      <div className="nav-head" style={{ padding: '6px 12px 6px 8px', flex: '0 0 auto' }}>
        <button className="iconbtn" onClick={onBack}>
          <Icon name="arrowLeft" size={18} />
        </button>
        <div style={{ flex: 1, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>
          Task Detail
        </div>
        {task.priority === 'urgent' && (
          <span className="pill pill-urgent">
            <span className="pdot" />
            Urgent
          </span>
        )}
      </div>

      <div className="scroll-body">

        {/* Location + mini-map */}
        <div className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Icon name="pin" size={18} style={{ color: 'var(--negative)' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>{zone?.label ?? 'Unknown zone'}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--mute)', marginTop: 1 }}>
                {zone?.tag_code}
              </div>
            </div>
          </div>
          <ZoneMiniMap zones={zones} targetId={task.zone_id} />
        </div>

        {/* Pest + Treatment side by side */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Pest</div>
            <div style={{ fontSize: 22, marginBottom: 6 }}>🦠</div>
            <div className="latin" style={{ fontWeight: 700, fontSize: 14, fontStyle: 'normal', lineHeight: 1.3 }}>
              {task.pest}
            </div>
            <div style={{ marginTop: 8 }}>
              <RiskPill risk={task.priority === 'urgent' ? 'high' : 'medium'} />
            </div>
          </div>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Treatment</div>
            <div style={{ fontSize: 22, marginBottom: 6 }}>💊</div>
            <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{task.product}</div>
            <div style={{ fontSize: 12, color: 'var(--body)', marginTop: 6 }}>
              Cover full zone, focus on affected plants
            </div>
          </div>
        </div>

        {/* Assigned */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Assigned by</div>
          <div className="row" style={{ gap: 18 }}>
            <div className="meta">
              <Icon name="person" size={15} />
              {task.assigned_by}
            </div>
            <div className="meta">
              <Icon name="clock" size={15} />
              {new Date(task.created_at).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
              })}
            </div>
          </div>
        </div>

        {/* Action */}
        {done ? (
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 10, padding: 18,
              background: 'var(--positive-pale)', borderRadius: 'var(--r-xl)',
              color: 'var(--positive-deep)', fontWeight: 600,
            }}
          >
            <Icon name="checkCircle" size={22} />
            Treatment completed
          </div>
        ) : inProgress ? (
          <button className="btn btn-primary" onClick={() => onLogTreatment(task)}>
            <Icon name="check" size={18} />
            Log Treatment
          </button>
        ) : (
          <button className="btn btn-primary" disabled={starting} onClick={handleStart}>
            {starting ? 'Starting…' : 'Start Task'}
            {!starting && <Icon name="arrowRight" size={18} />}
          </button>
        )}
      </div>
    </div>
  )
}
