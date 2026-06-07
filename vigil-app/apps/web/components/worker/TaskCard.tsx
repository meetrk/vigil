'use client'

import { Icon } from './icons'
import type { TreatmentTask } from '@vigil/types'

// Extended task with zone label for display
export interface TaskWithZone extends TreatmentTask {
  zoneLabel: string
}

const STATUS_META: Record<string, { label: string; pillClass: string; stripe: string }> = {
  pending: { label: 'Pending', pillClass: 'pill pill-normal', stripe: 'var(--negative)' },
  in_progress: { label: 'In progress', pillClass: 'pill pill-progress', stripe: 'var(--warning-deep)' },
  completed: { label: 'Done', pillClass: 'pill pill-done', stripe: 'var(--positive)' },
}

interface TaskCardProps {
  task: TaskWithZone
  onView: (task: TaskWithZone) => void
}

export function TaskCard({ task, onView }: TaskCardProps) {
  const sm = STATUS_META[task.status] ?? STATUS_META['pending']
  const done = task.status === 'completed'

  return (
    <button
      className="card"
      onClick={() => onView(task)}
      style={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        cursor: 'pointer',
        border: 'none',
        padding: 0,
        overflow: 'hidden',
        opacity: done ? 0.66 : 1,
      }}
    >
      <div style={{ display: 'flex' }}>
        <span style={{ width: 5, flex: '0 0 5px', background: sm.stripe }} />
        <div style={{ flex: 1, padding: 18 }}>
          <div className="between" style={{ alignItems: 'flex-start' }}>
            <div>
              {task.priority === 'urgent' ? (
                <span className="pill pill-urgent">
                  <span className="pdot" />
                  Urgent
                </span>
              ) : (
                <span className="pill pill-normal">Normal</span>
              )}
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 19,
                  marginTop: 10,
                }}
              >
                {task.zoneLabel}
              </div>
              <div className="latin" style={{ fontSize: 13 }}>{task.pest}</div>
            </div>
            <span className={sm.pillClass}>{sm.label}</span>
          </div>
          <hr className="divider" style={{ margin: '14px 0' }} />
          <div className="meta">
            <Icon name="pillIcon" size={15} />
            {task.product}
          </div>
          <div className="row" style={{ gap: 16, marginTop: 8 }}>
            <div className="meta">
              <Icon name="person" size={15} />
              {task.assigned_by}
            </div>
            <div className="meta">
              <Icon name="clock" size={15} />
              {new Date(task.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </button>
  )
}
