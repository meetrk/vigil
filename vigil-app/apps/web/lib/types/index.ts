// ============================================================
// Vigil — Shared TypeScript interfaces
// ============================================================

export type { Severity } from '../risk'

export interface Farm {
  id: string
  name: string
  created_at: string
}

export interface User {
  id: string
  role: 'leader' | 'worker'
  farm_id: string
  created_at: string
}

export interface Greenhouse {
  id: string
  farm_id: string
  name: string
  created_at: string
}

export interface FloorPlan {
  id: string
  greenhouse_id: string
  blob_url: string
  created_at: string
}

export interface Zone {
  id: string
  greenhouse_id: string
  floor_plan_id: string | null
  tag_code: string
  label: string
  x: number
  y: number
  w: number
  h: number
  assigned_to: string | null
}

export interface Detection {
  id: string
  zone_id: string
  confirmed_by: string
  species: string
  confidence: number
  severity: 'low' | 'medium' | 'high'
  photo_url: string | null
  voice_note_url: string | null
  ts: string
}

export interface TreatmentTask {
  id: string
  zone_id: string
  assigned_to: string
  assigned_by: string
  pest: string
  product: string
  priority: 'urgent' | 'normal'
  status: 'pending' | 'in_progress' | 'completed'
  created_at: string
}

export interface TreatmentLog {
  id: string
  task_id: string
  applied_by: string
  zone_id: string
  photo_url: string | null
  ts: string
  product_name: string | null
  dose: string | null
  eppo_code: string | null
  bbch_stage: string | null
}

export interface ForecastSnapshot {
  id: string
  zone_id: string
  species: string
  threshold_eta: number
  computed_at: string
}

// ── API input types ──────────────────────────────────────────

export interface DetectionCreate {
  zone_id: string
  species: string
  confidence: number
  severity: 'low' | 'medium' | 'high'
  confirmed_by: string
  photo_url?: string
  voice_note_url?: string
}

export interface TaskCreate {
  zone_id: string
  pest: string
  product: string
  assigned_to: string
  assigned_by: string
  priority: 'urgent' | 'normal'
}

export interface TreatmentLogCreate {
  applied_by: string
  zone_id: string
  photo_url?: string
  product_name?: string
  dose?: string
  eppo_code?: string
  bbch_stage?: string
}

// ── API response types ───────────────────────────────────────

export interface DetectionCreateResponse {
  id: string
}

export interface TaskCreateResponse {
  id: string
}

export interface ZoneResponse extends Zone {}

export interface ForecastResponse {
  snapshots: ForecastSnapshot[]
}
