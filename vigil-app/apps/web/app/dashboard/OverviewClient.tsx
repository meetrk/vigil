'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { Zone, Detection, TreatmentTask } from '@vigil/types'
import { StatCard } from '../../components/dashboard/StatCard'
import { ZoneGrid } from '../../components/dashboard/ZoneGrid'
import { DetectionFeedItem } from '../../components/dashboard/DetectionFeedItem'
import { ZoneDetailPanel } from '../../components/dashboard/ZoneDetailPanel'
import { TaskComposer } from '../../components/dashboard/TaskComposer'
import { Toast } from '../../components/dashboard/Toast'
import { Icon } from '../../components/dashboard/Icons'

type Severity = 'low' | 'medium' | 'high'

function computeStats(zones: Zone[], detections: Detection[], tasks: TreatmentTask[]) {
  const now = Date.now()
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
  const todayMs = 24 * 60 * 60 * 1000

  const totalDetections = detections.length
  const todayDetections = detections.filter(
    (d) => now - new Date(d.ts).getTime() < todayMs
  ).length

  const recentHighZoneIds = new Set(
    detections
      .filter(
        (d) =>
          d.severity === 'high' &&
          now - new Date(d.ts).getTime() < sevenDaysMs
      )
      .map((d) => d.zone_id)
  )
  const activeHotspots = recentHighZoneIds.size

  const pendingTasks = tasks.filter((t) => t.status === 'pending')
  const urgentTasks = pendingTasks.filter((t) => t.priority === 'urgent')

  const scoutedToday = new Set(
    detections
      .filter((d) => now - new Date(d.ts).getTime() < todayMs)
      .map((d) => d.zone_id)
  ).size

  return {
    totalDetections,
    todayDetections,
    activeHotspots,
    tasksPending: pendingTasks.length,
    tasksUrgent: urgentTasks.length,
    scoutedToday,
    totalZones: zones.length,
  }
}

function computeRiskRanking(
  zones: Zone[],
  detections: Detection[]
): Array<{ zone: Zone; score: number; topSpecies: string; severity: Severity }> {
  const now = Date.now()
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000

  return zones
    .map((zone) => {
      const recent = detections.filter(
        (d) =>
          d.zone_id === zone.id &&
          now - new Date(d.ts).getTime() < sevenDaysMs
      )
      const count = recent.length
      const score = Math.min(100, count * 10)

      const speciesCount: Record<string, number> = {}
      for (const d of recent) {
        speciesCount[d.species] = (speciesCount[d.species] ?? 0) + 1
      }
      const topSpecies =
        Object.entries(speciesCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'

      const severity: Severity = recent.some((d) => d.severity === 'high')
        ? 'high'
        : recent.some((d) => d.severity === 'medium')
        ? 'medium'
        : 'low'

      return { zone, score, topSpecies, severity }
    })
    .filter((z) => z.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
}

interface OverviewClientProps {
  zones: Zone[]
  initialDetections: Detection[]
  tasks: TreatmentTask[]
}

export function OverviewClient({
  zones,
  initialDetections,
  tasks: initialTasks,
}: OverviewClientProps) {
  const [detections, setDetections] = useState(initialDetections)
  const [tasks, setTasks] = useState(initialTasks)
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [composerPrefill, setComposerPrefill] = useState<{
    zoneId?: string
    pest?: string
  }>({})
  const [toast, setToast] = useState<{ message: string; sub: string } | null>(null)

  // Poll for new detections every 5 seconds
  const pollDetections = useCallback(async () => {
    try {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
      const res = await fetch(`/api/detections?since=${encodeURIComponent(fiveMinAgo)}`)
      if (res.ok) {
        const fresh: Detection[] = await res.json()
        if (fresh.length > 0) {
          setDetections((prev) => {
            const existingIds = new Set(prev.map((d) => d.id))
            const newOnes = fresh.filter((d) => !existingIds.has(d.id))
            if (newOnes.length === 0) return prev
            return [...newOnes, ...prev]
          })
        }
      }
    } catch {
      // silently ignore polling errors
    }
  }, [])

  useEffect(() => {
    const iv = setInterval(pollDetections, 5000)
    return () => clearInterval(iv)
  }, [pollDetections])

  const stats = computeStats(zones, detections, tasks)
  const ranking = computeRiskRanking(zones, detections)

  function openComposer(prefill: { zoneId?: string; pest?: string }) {
    setComposerPrefill(prefill)
    setComposerOpen(true)
  }

  function handleTaskSuccess(workerName: string) {
    setToast({ message: `Task assigned to ${workerName}`, sub: 'Worker notified' })
    // Refresh tasks
    fetch('/api/tasks')
      .then((r) => r.json())
      .then(setTasks)
      .catch(() => {})
  }

  // Feed: latest 8 detections with zone labels
  const feedDetections = [...detections]
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
    .slice(0, 8)

  // Today's tasks: latest 5
  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 5)

  const statusColors: Record<string, string> = {
    pending: 'var(--risk-med)',
    in_progress: '#38c8ff',
    completed: 'var(--positive)',
  }
  const statusLabels: Record<string, string> = {
    pending: 'PENDING',
    in_progress: 'IN PROGRESS',
    completed: 'DONE',
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-title">Good morning, leader</div>
          <div className="page-sub">
            Greenhouse A · overnight activity summarised below
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => openComposer({})}>
          <Icon name="plus" size={16} /> Assign task
        </button>
      </div>

      {/* Stat cards */}
      <div className="stat-row" style={{ marginBottom: 16 }}>
        <StatCard
          label="Total Detections"
          value={stats.totalDetections}
          deltaDir="up"
          deltaLabel={`${stats.todayDetections} today`}
          icon="pin"
          iconBg="var(--risk-high-bg)"
          iconColor="var(--risk-high)"
        />
        <StatCard
          label="Active Hotspots"
          value={stats.activeHotspots}
          deltaDir="up"
          deltaLabel="high severity zones (7d)"
          icon="flame"
          iconBg="var(--risk-med-bg)"
          iconColor="var(--risk-med)"
        />
        <StatCard
          label="Tasks Pending"
          value={stats.tasksPending}
          deltaDir="flat"
          deltaLabel={`${stats.tasksUrgent} urgent`}
          icon="clipboard"
          iconBg="var(--primary-pale)"
          iconColor="var(--ink-deep)"
        />
        <StatCard
          label="Rows Scouted"
          value={stats.scoutedToday}
          total={stats.totalZones}
          deltaDir="flat"
          deltaLabel={
            stats.totalZones > 0
              ? `${Math.round((stats.scoutedToday / stats.totalZones) * 100)}% of greenhouse`
              : '0% of greenhouse'
          }
          icon="rows"
          iconBg="var(--canvas-soft)"
          iconColor="var(--body)"
        />
      </div>

      {/* Map + feed */}
      <div className="row-60-40" style={{ marginBottom: 16 }}>
        <div className="card" style={{ padding: 18 }}>
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div>
              <div className="sec-title">Floor Plan Heatmap</div>
              <div className="sec-sub">
                Live risk across {zones.length} rows · click a zone for detail
              </div>
            </div>
            <Link
              href="/dashboard/floor-plan"
              className="link-arrow"
              style={{ textDecoration: 'none' }}
            >
              View full floor plan{' '}
              <Icon name="arrowright" size={14} />
            </Link>
          </div>
          <ZoneGrid
            zones={zones}
            detections={detections}
            height={372}
            selectedZoneId={selectedZone?.id ?? null}
            onZoneClick={setSelectedZone}
            showLink={false}
          />
        </div>

        <div
          className="card"
          style={{
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div
              className="sec-title"
              style={{ display: 'flex', alignItems: 'center', gap: 9 }}
            >
              Live Detections{' '}
              <span className="badge-live">
                <span className="dot" />
                Live
              </span>
            </div>
          </div>
          <div className="feed" style={{ maxHeight: 372, overflowY: 'auto' }}>
            {feedDetections.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: 'var(--mute)',
                  fontSize: 13.5,
                  padding: '40px 0',
                }}
              >
                No detections yet. Workers will appear here as they scout.
              </div>
            ) : (
              feedDetections.map((d) => {
                const zone = zones.find((z) => z.id === d.zone_id)
                return (
                  <DetectionFeedItem
                    key={d.id}
                    detection={d}
                    zoneLabel={zone?.label}
                    onClick={() => zone && setSelectedZone(zone)}
                  />
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Risk ranking + Today's tasks */}
      <div className="row-60-40">
        <div className="card">
          <div className="sec-head" style={{ padding: '16px 18px 12px' }}>
            <div className="sec-title">Risk Ranking</div>
            <Link
              href="/dashboard/floor-plan"
              className="link-arrow"
              style={{ textDecoration: 'none' }}
            >
              Floor plan <Icon name="arrowright" size={14} />
            </Link>
          </div>
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ width: 44 }}>#</th>
                <th>Zone</th>
                <th>Risk score</th>
                <th>Top pest</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {ranking.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--mute)', padding: '24px' }}>
                    No high-risk zones detected
                  </td>
                </tr>
              ) : (
                ranking.map(({ zone, score, topSpecies, severity }, i) => {
                  const scoreColor =
                    severity === 'high'
                      ? 'var(--risk-high)'
                      : severity === 'medium'
                      ? 'var(--risk-med)'
                      : 'var(--risk-low)'
                  return (
                    <tr
                      key={zone.id}
                      className="clickable"
                      onClick={() => setSelectedZone(zone)}
                    >
                      <td>
                        <span className="rank-badge">{i + 1}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{zone.label}</td>
                      <td>
                        <span className="score">
                          <span className="num" style={{ color: scoreColor }}>
                            {score}
                          </span>
                          <span className="bar">
                            <i style={{ width: score + '%', background: scoreColor }} />
                          </span>
                        </span>
                      </td>
                      <td style={{ fontStyle: 'italic', fontSize: 13 }}>
                        {topSpecies}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            openComposer({ zoneId: zone.id, pest: topSpecies })
                          }}
                        >
                          Assign task
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="sec-head" style={{ padding: '16px 18px 12px' }}>
            <div className="sec-title">Today&apos;s Tasks</div>
            <Link
              href="/dashboard/campaigns"
              className="link-arrow"
              style={{ textDecoration: 'none' }}
            >
              View all <Icon name="arrowright" size={14} />
            </Link>
          </div>
          <div style={{ padding: '0 8px 8px' }}>
            {recentTasks.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: 'var(--mute)',
                  fontSize: 13.5,
                  padding: '24px 0',
                }}
              >
                No tasks assigned yet
              </div>
            ) : (
              recentTasks.map((t) => {
                const zone = zones.find((z) => z.id === t.zone_id)
                const statusColor = statusColors[t.status] ?? 'var(--mute)'
                const statusLabel = statusLabels[t.status] ?? t.status
                return (
                  <div
                    key={t.id}
                    className="zone-list-row"
                    onClick={() => zone && setSelectedZone(zone)}
                    style={{ padding: '11px 12px' }}
                  >
                    <div className="zl-left">
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: 99,
                          background: statusColor,
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                          {zone?.label ?? 'Zone'} · {t.product}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--mute)',
                            marginTop: 2,
                          }}
                        >
                          {t.assigned_to}
                          {t.priority === 'urgent' && (
                            <span
                              style={{ color: 'var(--negative)', fontWeight: 700 }}
                            >
                              {' '}
                              · URGENT
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: statusColor,
                        letterSpacing: '.03em',
                      }}
                    >
                      {statusLabel}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Zone detail panel */}
      {selectedZone && (
        <ZoneDetailPanel
          zone={selectedZone}
          detections={detections}
          logs={[]}
          tasks={tasks}
          onClose={() => setSelectedZone(null)}
          onAssignTask={() => {
            openComposer({ zoneId: selectedZone.id })
            setSelectedZone(null)
          }}
        />
      )}

      {/* Task Composer modal */}
      {composerOpen && (
        <TaskComposer
          zones={zones}
          prefillZoneId={composerPrefill.zoneId}
          prefillPest={composerPrefill.pest}
          onClose={() => setComposerOpen(false)}
          onSuccess={handleTaskSuccess}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          sub={toast.sub}
          onDismiss={() => setToast(null)}
        />
      )}
    </>
  )
}
