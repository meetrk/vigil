import { FloorPlanClient } from './FloorPlanClient'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'
import { appBaseUrl } from '@/lib/app-url'

async function safeFetchJson<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${appBaseUrl}${path}`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

async function fetchAll() {
  const [zones, detections, tasks] = await Promise.all([
    safeFetchJson<Zone>('/api/zones'),
    safeFetchJson<Detection>('/api/detections'),
    safeFetchJson<TreatmentTask>('/api/tasks'),
  ])
  return { zones, detections, tasks, logs: [] as TreatmentLog[] }
}

export default async function FloorPlanPage() {
  const { zones, detections, tasks, logs } = await fetchAll()
  return (
    <FloorPlanClient
      zones={zones}
      detections={detections}
      tasks={tasks}
      logs={logs}
    />
  )
}
