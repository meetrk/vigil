# Vigil — Data Model

Source of truth: `vigil-app/packages/db/schema.ts` (Drizzle) ↔ `vigil-app/packages/types/index.ts` (TS).

```mermaid
erDiagram
  FARMS ||--o{ USERS : has
  FARMS ||--o{ GREENHOUSES : owns
  GREENHOUSES ||--o{ FLOOR_PLANS : has
  GREENHOUSES ||--o{ ZONES : contains
  FLOOR_PLANS ||--o{ ZONES : "lays out"
  ZONES ||--o{ DETECTIONS : "observed in"
  ZONES ||--o{ TREATMENT_TASKS : "targets"
  ZONES ||--o{ FORECAST_SNAPSHOTS : "projected for"
  TREATMENT_TASKS ||--o{ TREATMENT_LOGS : "produces"

  FARMS {
    uuid id PK
    text name
    timestamp created_at
  }
  USERS {
    uuid id PK
    text role "leader | worker"
    uuid farm_id FK
    timestamp created_at
  }
  GREENHOUSES {
    uuid id PK
    uuid farm_id FK
    text name
    timestamp created_at
  }
  FLOOR_PLANS {
    uuid id PK
    uuid greenhouse_id FK
    text blob_url
    timestamp created_at
  }
  ZONES {
    uuid id PK
    uuid greenhouse_id FK
    uuid floor_plan_id FK "nullable"
    text tag_code UK
    text label
    real x
    real y
    real w
    real h
  }
  DETECTIONS {
    uuid id PK
    uuid zone_id FK
    text confirmed_by
    text species
    real confidence
    text severity "low | medium | high"
    text photo_url "nullable"
    text voice_note_url "nullable"
    timestamp ts
  }
  TREATMENT_TASKS {
    uuid id PK
    uuid zone_id FK
    text assigned_to
    text assigned_by
    text pest
    text product
    text priority "urgent | normal"
    text status "pending | in_progress | completed"
    timestamp created_at
  }
  TREATMENT_LOGS {
    uuid id PK
    uuid task_id FK
    text applied_by
    uuid zone_id FK
    text photo_url "nullable"
    timestamp ts
  }
  FORECAST_SNAPSHOTS {
    uuid id PK
    uuid zone_id FK
    text species
    real threshold_eta
    timestamp computed_at
  }
```

## Notes

- `users.role` is a free text column today (`'leader' | 'worker'` enforced in app code, not DB). Promote to a Postgres enum when scope hardens.
- `zones.x/y/w/h` are normalized coordinates on the floor plan (0–1), driving the heatmap and worker map view.
- `confirmed_by`, `assigned_to`, `assigned_by`, `applied_by` are display-name strings for the demo, not FKs to `users.id`. Tighten to FK when Clerk identities are wired through.
- `forecast_snapshots.threshold_eta` is days-to-action-threshold from the logistic-growth model run at `computed_at`.
