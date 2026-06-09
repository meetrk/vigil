import { FloorPlanClient } from './FloorPlanClient'
import type { Zone, Detection, TreatmentTask, TreatmentLog } from '@vigil/types'
import { appBaseUrl } from '@/lib/app-url'

async function fetchAll() {
  const [zonesRes, detectionsRes, tasksRes] = await Promise.all([
    fetch(`${appBaseUrl}/api/zones`, { cache: 'no-store' }),
    fetch(`${appBaseUrl}/api/detections`, { cache: 'no-store' }),
    fetch(`${appBaseUrl}/api/tasks`, { cache: 'no-store' }),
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
