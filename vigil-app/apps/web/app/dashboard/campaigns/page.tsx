import { CampaignsClient } from './CampaignsClient'
import type { Zone, TreatmentTask } from '@vigil/types'

async function fetchAll() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const [zonesRes, tasksRes] = await Promise.all([
    fetch(`${base}/api/zones`, { cache: 'no-store' }),
    fetch(`${base}/api/tasks`, { cache: 'no-store' }),
  ])
  const zones: Zone[] = zonesRes.ok ? await zonesRes.json() : []
  const tasks: TreatmentTask[] = tasksRes.ok ? await tasksRes.json() : []
  return { zones, tasks }
}

export default async function CampaignsPage() {
  const { zones, tasks } = await fetchAll()
  return <CampaignsClient zones={zones} tasks={tasks} />
}
