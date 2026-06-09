# Vigil — Data Model

> Drizzle ORM schema. All IDs are UUIDs. All timestamps are `timestamp with time zone`. See PRD §4 for field-level notes.

```mermaid
erDiagram
    Farm {
        uuid id PK
        text name
        uuid owner_user_id FK
    }
    User {
        uuid id PK
        text clerk_id "nullable — reserved for post-demo Clerk integration"
        text role "leader | worker"
        uuid farm_id FK
    }
    Greenhouse {
        uuid id PK
        uuid farm_id FK
        text name
    }
    FloorPlan {
        uuid id PK
        uuid greenhouse_id FK
        text blob_url
        timestamp created_at
    }
    Zone {
        uuid id PK
        uuid greenhouse_id FK
        uuid floor_plan_id FK
        text tag_code
        text label
        float x "% of image width"
        float y "% of image height"
        float w
        float h
    }
    Detection {
        uuid id PK
        uuid zone_id FK
        uuid confirmed_by FK
        text species
        float confidence
        text severity "low | medium | high"
        text photo_url
        text voice_note_url
        timestamp ts
    }
    TreatmentTask {
        uuid id PK
        uuid zone_id FK
        uuid assigned_to FK
        uuid assigned_by FK
        text pest
        text product
        text priority "urgent | normal"
        text status "pending | in_progress | completed"
    }
    TreatmentLog {
        uuid id PK
        uuid task_id FK
        uuid applied_by FK
        uuid zone_id FK
        text photo_url
        timestamp ts
        text product_name "TODO — compliance P3"
        text dose "TODO — compliance P3"
        text eppo_code "TODO — compliance P3"
        text bbch_stage "TODO — compliance P3"
    }
    ForecastSnapshot {
        uuid id PK
        uuid zone_id FK
        text species
        int threshold_eta "days; 0 = threshold exceeded"
        timestamp computed_at
    }
    EnvironmentReading {
        uuid id PK
        uuid greenhouse_id FK
        float temperature "°C air temp"
        float humidity "% RH"
        float co2 "ppm"
        float light "µmol/m²/s PAR"
        float soil_moisture "% volumetric"
        float airflow "m/s"
        float leaf_temp "°C"
        timestamp ts
        text source "priva | ridder | manual | demo"
    }

    Farm ||--o{ User : employs
    Farm ||--o{ Greenhouse : has
    Greenhouse ||--o{ FloorPlan : has
    Greenhouse ||--o{ Zone : contains
    FloorPlan ||--o{ Zone : defines
    Zone ||--o{ Detection : receives
    Zone ||--o{ TreatmentTask : targets
    Zone ||--o{ TreatmentLog : tracks
    Zone ||--o{ ForecastSnapshot : forecasts
    User ||--o{ Detection : "confirms (confirmed_by)"
    User ||--o{ TreatmentTask : "assigned_to"
    User ||--o{ TreatmentTask : "assigned_by"
    User ||--o{ TreatmentLog : "applied_by"
    TreatmentTask ||--o{ TreatmentLog : "completed via"
    Greenhouse ||--o{ EnvironmentReading : measures
```

## Notes

**One active floor plan per greenhouse.** `FloorPlan` rows accumulate on re-upload; the latest `created_at` per `greenhouse_id` is the active plan. Zones are tied to their floor plan via `floor_plan_id`.

**`tag_code` is the physical anchor.** When a worker scans a QR code, the app calls `GET /api/zones?tag_code=<scanned>` to resolve the Zone. `tag_code` is auto-generated from the `label` on floor plan extraction (server-side slugify).

**`EnvironmentReading` is append-only.** One row per reading timestamp per greenhouse. Dashboard shows only the latest row per greenhouse. The forecast ML model (post-MVP) will train on historical rows. For demo, rows are seeded with plausible dummy values.

**`ForecastSnapshot` is upserted, not appended.** One row per `(zone_id, species)` — overwritten on each forecast compute run. Historical snapshots are not retained for MVP.

**`TreatmentLog` compliance fields are nullable for now.** The four P3 fields (`product_name`, `dose`, `eppo_code`, `bbch_stage`) must be added as nullable columns to allow existing logs to stay valid when the migration runs.

## Forecast model parameters

Logistic growth: `N(t) = K / (1 + ((K - N0) / N0) * exp(-r * t))`

| Species | K (threshold) | r (growth rate/day) |
|---|---|---|
| Botrytis | 10 | 0.15 |
| Spider Mites | 15 | 0.20 |
| Whitefly | 12 | 0.18 |
| Aphids | 8 | 0.22 |
| default | 10 | 0.15 |

`N0` = sum of severity scores in zone for that species: `low=1, medium=3, high=5`.
