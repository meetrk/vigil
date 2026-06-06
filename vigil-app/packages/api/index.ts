import type {
  Detection,
  DetectionCreate,
  DetectionCreateResponse,
  Zone,
  TreatmentTask,
  TaskCreate,
  TaskCreateResponse,
  TreatmentLogCreate,
  ForecastSnapshot,
} from '@vigil/types'

const BASE =
  typeof process !== 'undefined'
    ? (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000')
    : 'http://localhost:3000'

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${init?.method ?? 'GET'} ${path} → ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

// ── Detections ───────────────────────────────────────────────

export function getDetections(params?: {
  since?: string
  zoneId?: string
}): Promise<Detection[]> {
  const qs = new URLSearchParams()
  if (params?.since) qs.set('since', params.since)
  if (params?.zoneId) qs.set('zone_id', params.zoneId)
  const query = qs.toString() ? `?${qs}` : ''
  return apiFetch<Detection[]>(`/api/detections${query}`)
}

export function createDetection(
  data: DetectionCreate,
): Promise<DetectionCreateResponse> {
  return apiFetch<DetectionCreateResponse>('/api/detections', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// ── Zones ────────────────────────────────────────────────────

export function getZoneByTagCode(tagCode: string): Promise<Zone> {
  return apiFetch<Zone>(`/api/zones?tag_code=${encodeURIComponent(tagCode)}`)
}

// ── Tasks ────────────────────────────────────────────────────

export function getTasks(workerName?: string): Promise<TreatmentTask[]> {
  const query = workerName
    ? `?assigned_to=${encodeURIComponent(workerName)}`
    : ''
  return apiFetch<TreatmentTask[]>(`/api/tasks${query}`)
}

export function createTask(data: TaskCreate): Promise<TaskCreateResponse> {
  return apiFetch<TaskCreateResponse>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateTask(id: string, status: string): Promise<void> {
  return apiFetch<void>(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function logTreatment(
  taskId: string,
  data: TreatmentLogCreate,
): Promise<void> {
  return apiFetch<void>(`/api/tasks/${taskId}/log`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// ── Forecast ─────────────────────────────────────────────────

export function getForecast(): Promise<ForecastSnapshot[]> {
  return apiFetch<ForecastSnapshot[]>('/api/forecast')
}

export function computeForecast(): Promise<void> {
  return apiFetch<void>('/api/forecast/compute', { method: 'POST' })
}
