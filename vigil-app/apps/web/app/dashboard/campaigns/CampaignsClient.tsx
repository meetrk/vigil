'use client'

import { useState } from 'react'
import type { Zone, TreatmentTask } from '@vigil/types'
import { TaskComposer } from '@/components/dashboard/TaskComposer'
import { Icon } from '@/components/dashboard/Icons'
import { Toast } from '@/components/dashboard/Toast'

interface CampaignsClientProps {
  zones: Zone[]
  tasks: TreatmentTask[]
}

const STATUS_ORDER: TreatmentTask['status'][] = ['pending', 'in_progress', 'completed']
const STATUS_LABEL: Record<TreatmentTask['status'], string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Done',
}
const STATUS_CLASS: Record<TreatmentTask['status'], string> = {
  pending: 'pill-high',
  in_progress: 'pill-med',
  completed: 'pill-low',
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

async function patchStatus(id: string, status: TreatmentTask['status']) {
  await fetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
}

export function CampaignsClient({ zones, tasks: initial }: CampaignsClientProps) {
  const [tasks, setTasks] = useState<TreatmentTask[]>(initial)
  const [filter, setFilter] = useState<TreatmentTask['status'] | 'all'>('all')
  const [composerOpen, setComposerOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const zoneMap = Object.fromEntries(zones.map((z) => [z.id, z]))

  const visible = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)
  const counts = {
    all: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  }

  async function advance(task: TreatmentTask) {
    const idx = STATUS_ORDER.indexOf(task.status)
    if (idx >= STATUS_ORDER.length - 1) return
    const next = STATUS_ORDER[idx + 1]
    await patchStatus(task.id, next)
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)))
    setToast(`Task moved to ${STATUS_LABEL[next]}`)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Campaigns</div>
          <div className="page-sub">Treatment tasks assigned to workers</div>
        </div>
        <button className="btn btn-primary" onClick={() => setComposerOpen(true)}>
          <Icon name="plus" size={16} />
          New Task
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
        {(['all', ...STATUS_ORDER] as const).map((s) => (
          <button
            key={s}
            className="chip"
            style={
              filter === s
                ? { borderColor: 'var(--ink)', background: 'var(--ink)', color: '#fff', fontWeight: 600 }
                : {}
            }
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'All' : STATUS_LABEL[s]}
            <span
              style={{
                background: filter === s ? 'rgba(255,255,255,0.18)' : 'var(--canvas-soft)',
                color: filter === s ? '#fff' : 'var(--body)',
                borderRadius: 99,
                padding: '1px 7px',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {counts[s]}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <div style={{ padding: '52px 0', textAlign: 'center' }}>
            <div style={{ fontSize: 30, marginBottom: 12 }}>📋</div>
            <h3 style={{ marginBottom: 8 }}>No tasks</h3>
            <p style={{ color: 'var(--body)', fontSize: 14 }}>
              {filter === 'all'
                ? 'Create your first treatment campaign above.'
                : `No tasks with status "${STATUS_LABEL[filter as TreatmentTask['status']]}".`}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {visible.map((task) => {
            const zone = zoneMap[task.zone_id]
            const canAdvance = task.status !== 'completed'
            return (
              <div
                key={task.id}
                className="card"
                style={{
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  borderLeft: `4px solid ${
                    task.status === 'pending'
                      ? 'var(--risk-high)'
                      : task.status === 'in_progress'
                        ? 'var(--warning)'
                        : 'var(--positive)'
                  }`,
                }}
              >
                {task.priority === 'urgent' && (
                  <span className="pill pill-high" style={{ flexShrink: 0, fontSize: 11 }}>
                    URGENT
                  </span>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{task.pest}</span>
                    <span className={`pill ${STATUS_CLASS[task.status]}`} style={{ fontSize: 11 }}>
                      <span className="pdot" />
                      {STATUS_LABEL[task.status]}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: 'var(--body)',
                      marginTop: 5,
                      display: 'flex',
                      gap: 14,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span>📍 {zone?.label ?? task.zone_id}</span>
                    <span>💊 {task.product}</span>
                    <span>👤 {task.assigned_to}</span>
                    <span style={{ color: 'var(--mute)' }}>{timeAgo(task.created_at)}</span>
                  </div>
                </div>

                {canAdvance ? (
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ flexShrink: 0 }}
                    onClick={() => advance(task)}
                  >
                    {task.status === 'pending' ? 'Start' : 'Mark Done'}
                  </button>
                ) : (
                  <span style={{ color: 'var(--positive)', fontWeight: 700, fontSize: 20 }}>✓</span>
                )}
              </div>
            )
          })}
        </div>
      )}

      {composerOpen && (
        <TaskComposer
          zones={zones}
          onClose={() => setComposerOpen(false)}
          onSuccess={(worker) => {
            setComposerOpen(false)
            setToast(`Task assigned to ${worker}`)
            fetch('/api/tasks')
              .then((r) => r.json())
              .then(setTasks)
              .catch(() => null)
          }}
        />
      )}

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
