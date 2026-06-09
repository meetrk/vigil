import { CampaignsClient } from './CampaignsClient'
import type { Zone, TreatmentTask } from '@vigil/types'
import { appBaseUrl } from '@/lib/app-url'

async function fetchAll() {
  const [zonesRes, tasksRes] = await Promise.all([
    fetch(`${appBaseUrl}/api/zones`, { cache: 'no-store' }),
    fetch(`${appBaseUrl}/api/tasks`, { cache: 'no-store' }),
  ])
  const zones: Zone[] = zonesRes.ok ? await zonesRes.json() : []
  const tasks: TreatmentTask[] = tasksRes.ok ? await tasksRes.json() : []
  return { zones, tasks }
}

export default async function CampaignsPage() {
  const { zones, tasks } = await fetchAll()
  return <CampaignsClient zones={zones} tasks={tasks} />
}
