import { FloorPlanClient } from './FloorPlanClient'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'

async function fetchAll() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const [zonesRes, detectionsRes, tasksRes] = await Promise.all([
    fetch(`${base}/api/zones`, { cache: 'no-store' }),
    fetch(`${base}/api/detections`, { cache: 'no-store' }),
    fetch(`${base}/api/tasks`, { cache: 'no-store' }),
  ])
  const zones: Zone[] = zonesRes.ok ? await zonesRes.json() : []
  const detections: Detection[] = detectionsRes.ok ? await detectionsRes.json() : []
  const tasks: TreatmentTask[] = tasksRes.ok ? await tasksRes.json() : []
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
