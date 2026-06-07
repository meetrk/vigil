'use client'

import { useCallback, useEffect, useState } from 'react'
import { TaskCard, type TaskWithZone } from './TaskCard'
import { TaskDetailScreen } from './TaskDetailScreen'
import { TreatmentLogger } from './TreatmentLogger'
import { SuccessToast } from './SuccessToast'
import { Icon } from './icons'
import type { Zone, TreatmentTask } from '@vigil/types'

type Screen =
  | { name: 'list' }
  | { name: 'detail'; task: TreatmentTask }
  | { name: 'logger'; task: TreatmentTask }
  | { name: 'success'; zoneLabel: string; product: string }

type Filter = 'all' | 'pending' | 'in_progress' | 'completed'

const FILTER_LABELS: Record<Filter, string> = {
  all: 'All',
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Done',
}

export function TasksTab() {
  const [screen, setScreen] = useState<Screen>({ name: 'list' })
  const [tasks, setTasks] = useState<TreatmentTask[]>([])
  const [zones, setZones] = useState<Zone[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(false)
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    try {
      const [tRes, zRes] = await Promise.all([
        fetch('/api/tasks', { signal: ctrl.signal }),
        fetch('/api/zones', { signal: ctrl.signal }),
      ])
      if (!tRes.ok || !zRes.ok) throw new Error('API error')
      const [t, z] = await Promise.all([tRes.json(), zRes.json()])
      setTasks(Array.isArray(t) ? t : [])
      setZones(Array.isArray(z) ? z : [])
    } catch {
      setError(true)
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const zoneMap = Object.fromEntries(zones.map((z) => [z.id, z]))

  const tasksWithZone: TaskWithZone[] = tasks.map((t) => ({
    ...t,
    zoneLabel: zoneMap[t.zone_id]?.label ?? t.zone_id,
  }))

  const visible = filter === 'all'
    ? tasksWithZone
    : tasksWithZone.filter((t) => t.status === filter)

  // ── List ─────────────────────────────────────────────────────
  if (screen.name === 'list') {
    return (
      {/* overflow:hidden on screen; only the card list scrolls — chips never get covered */}
      <div className="screen fade-enter" style={{ background: 'var(--canvas-soft)', overflow: 'hidden' }}>
        <div className="screen-head" style={{ flex: '0 0 auto' }}>
          <div style={{ padding: '8px 20px 0' }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Assigned to you</div>
            <div className="largetitle">Tasks</div>
            <div className="subtitle">
              {loading ? 'Loading…' : `${tasks.length} total · tap to manage`}
            </div>
          </div>
        </div>

        {/* Filter chips — fixed strip above the scrollable list */}
        <div style={{ flex: '0 0 auto', padding: '0 20px 14px', display: 'flex', gap: 8, overflowX: 'auto', background: 'var(--canvas-soft)' }}>
          {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => {
            const count = f === 'all' ? tasks.length : tasks.filter((t) => t.status === f).length
            return (
              <button
                key={f}
                style={{
                  flexShrink: 0,
                  padding: '6px 14px',
                  borderRadius: 99,
                  border: `1.5px solid ${filter === f ? 'var(--ink)' : 'var(--canvas-line)'}`,
                  background: filter === f ? 'var(--ink)' : 'var(--canvas)',
                  color: filter === f ? '#fff' : 'var(--body)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
                onClick={() => setFilter(f)}
              >
                {FILTER_LABELS[f]} · {count}
              </button>
            )
          })}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 20px 28px' }}>
          {loading ? (
            <div className="empty">
              <div className="emoji-frame" style={{ fontSize: 28 }}>📋</div>
              <p>Loading tasks…</p>
            </div>
          ) : error ? (
            <div className="empty">
              <div className="emoji-frame">
                <Icon name="alert" size={28} style={{ color: 'var(--negative)' }} />
              </div>
              <h3>Can&apos;t reach server</h3>
              <p>Make sure the dev server is running, then tap retry.</p>
              <button className="btn btn-primary btn-sm" onClick={fetchData}>Retry</button>
            </div>
          ) : visible.length === 0 ? (
            <div className="empty">
              <div className="emoji-frame">
                <Icon name="checkCircle" size={32} />
              </div>
              <h3>{filter === 'all' ? 'No tasks assigned' : `No ${FILTER_LABELS[filter]} tasks`}</h3>
              <p>Check back after the farm leader assigns treatment tasks.</p>
            </div>
          ) : (
            <div className="stack">
              {visible.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  onView={(task) => setScreen({ name: 'detail', task })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Detail ───────────────────────────────────────────────────
  if (screen.name === 'detail') {
    return (
      <TaskDetailScreen
        task={screen.task}
        zone={zoneMap[screen.task.zone_id]}
        zones={zones}
        onBack={() => setScreen({ name: 'list' })}
        onStarted={(updated) => setScreen({ name: 'detail', task: updated })}
        onLogTreatment={(task) => setScreen({ name: 'logger', task })}
      />
    )
  }

  // ── Logger ───────────────────────────────────────────────────
  if (screen.name === 'logger') {
    const zone = zoneMap[screen.task.zone_id]
    return (
      <div style={{ position: 'relative', height: '100%' }}>
        <TaskDetailScreen
          task={screen.task}
          zone={zone}
          zones={zones}
          onBack={() => setScreen({ name: 'detail', task: screen.task })}
          onStarted={() => {}}
          onLogTreatment={() => {}}
        />
        <TreatmentLogger
          task={screen.task}
          zoneLabel={zone?.label ?? screen.task.zone_id}
          onClose={() => setScreen({ name: 'detail', task: screen.task })}
          onSubmitted={() => {
            const zoneLabel = zone?.label ?? screen.task.zone_id
            setScreen({ name: 'success', zoneLabel, product: screen.task.product })
            fetchData()
            setTimeout(() => setScreen({ name: 'list' }), 2500)
          }}
        />
      </div>
    )
  }

  // ── Success ──────────────────────────────────────────────────
  if (screen.name === 'success') {
    return (
      <div
        className="screen"
        style={{
          background: 'var(--canvas-soft)',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 40,
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 99,
              background: 'var(--positive-pale)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--positive)',
            }}
          >
            <Icon name="checkCircle" size={40} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>Treatment logged</div>
            <div style={{ fontSize: 14, color: 'var(--body)', marginTop: 4 }}>
              Returning to task list…
            </div>
          </div>
        </div>
        <SuccessToast
          title={`${screen.zoneLabel} treated`}
          subtitle={screen.product}
        />
      </div>
    )
  }

  return null
}
