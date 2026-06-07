'use client'

import { useState } from 'react'
import { Icon } from './icons'
import { RiskPill } from './RiskPill'
import type { TreatmentTask, Zone } from '@vigil/types'

interface TaskDetailScreenProps {
  task: TreatmentTask
  zone: Zone | undefined
  onBack: () => void
  onStarted: (task: TreatmentTask) => void
  onLogTreatment: (task: TreatmentTask) => void
}

export function TaskDetailScreen({ task, zone, onBack, onStarted, onLogTreatment }: TaskDetailScreenProps) {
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
      <div className="nav-head" style={{ padding: '6px 12px 6px 8px' }}>
        <button className="iconbtn" onClick={onBack}>
          <Icon name="arrowLeft" size={18} />
        </button>
        <div className="nav-head title" style={{ flex: 1 }}>Task Detail</div>
        {task.priority === 'urgent' && (
          <span className="pill pill-urgent">
            <span className="pdot" />
            Urgent
          </span>
        )}
      </div>

      <div className="scroll-body">
        {/* Zone */}
        <div className="card-sage" style={{ marginBottom: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Location</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 24 }}>📍</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>{zone?.label ?? 'Unknown zone'}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--mute)', marginTop: 2 }}>
                {zone?.tag_code}
              </div>
            </div>
          </div>
        </div>

        {/* Pest */}
        <div className="card-sage" style={{ marginBottom: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Pest / Issue</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 24 }}>🦠</span>
            <div>
              <div className="latin" style={{ fontWeight: 700, fontSize: 17, fontStyle: 'normal' }}>
                {task.pest}
              </div>
              <RiskPill risk={task.priority === 'urgent' ? 'high' : 'medium'} />
            </div>
          </div>
        </div>

        {/* Treatment */}
        <div className="card-sage" style={{ marginBottom: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Treatment</div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <span style={{ fontSize: 24 }}>💊</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{task.product}</div>
              <div style={{ fontSize: 13, color: 'var(--body)', marginTop: 4 }}>
                Cover full zone, focus on affected plants
              </div>
            </div>
          </div>
        </div>

        {/* Assigned by */}
        <div className="card-sage" style={{ marginBottom: 28 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Assigned</div>
          <div className="row" style={{ gap: 14 }}>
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
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              padding: 18,
              background: 'var(--positive-pale)',
              borderRadius: 'var(--r-xl)',
              color: 'var(--positive-deep)',
              fontWeight: 600,
            }}
          >
            <Icon name="checkCircle" size={22} />
            Treatment completed
          </div>
        ) : inProgress ? (
          <button
            className="btn btn-primary"
            onClick={() => onLogTreatment(task)}
          >
            <Icon name="check" size={18} />
            Log Treatment
          </button>
        ) : (
          <button
            className="btn btn-primary"
            disabled={starting}
            onClick={handleStart}
          >
            {starting ? 'Starting…' : 'Start Task'}
            {!starting && <Icon name="arrowRight" size={18} />}
          </button>
        )}
      </div>
    </div>
  )
}
