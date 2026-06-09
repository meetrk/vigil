# Vigil — System Architecture

> **As-built** — reflects the current implementation. Key divergence from original PRD spec: the worker app runs as Next.js routes served via a Capacitor WebView on iOS (native SwiftUI + Core ML deferred to Phase 6).

```mermaid
flowchart TB
    subgraph iOS["iOS Device (Capacitor)"]
        cap["Capacitor WebView\n/worker routes"]
        cm["Core ML — deferred\n(Phase 6)"]
    end

    subgraph Vercel["Vercel Platform"]
        subgraph app["Next.js 15 App Router (monorepo apps/web)"]
            wroutes["/worker/* — Worker UI\n(loaded by Capacitor)"]
            droutes["/dashboard/* — Leader Dashboard"]
            api["Route Handlers\n/api/*"]
        end
        blob["Vercel Blob\ndetections/photos/\ndetections/voice/\ntasks/logs/"]
        cron["Vercel Cron\nPOST /api/forecast/compute\ndaily 06:00 UTC"]
        gateway["Vercel AI Gateway\nvision model"]
    end

    subgraph neon["Neon Postgres"]
        db["Neon DB\nDrizzle ORM schema"]
    end

    cap -->|"HTTP"| api
    droutes -->|"server components / actions"| api
    api -->|"Drizzle queries"| db
    api -->|"upload / signed URLs"| blob
    api -->|"floor plan image (multipart)"| gateway
    gateway -->|"zone polygons { label x y w h }[]"| api
    cron -->|"POST"| api
```

## Component boundaries

| Component | Responsibility | Talks to |
|---|---|---|
| Capacitor WebView | Renders `/worker/*` in a native iOS shell; forwards camera/mic permissions | `/api/*` via HTTP |
| `/worker/*` routes | Scout flow: assignment list → QR scan → live walk → pest sheet → log detection | `/api/zones`, `/api/detections`, `/api/tasks` |
| `/dashboard/*` routes | Leader flow: overview, floor plan, forecast, campaigns, history, settings | `/api/*` via server components + server actions |
| `/api/floor-plan/upload` | Accepts image → Vercel Blob → AI Gateway → zone extraction → DB upsert | Blob, AI Gateway, Neon |
| `/api/detections` | Ingest detection (photo + voice → Blob), write Detection row, trigger forecast compute | Blob, Neon, `/api/forecast/compute` |
| `/api/tasks` | CRUD for TreatmentTask; role-scoped (workers see own, leaders see all) — role check deferred until auth is added | Neon |
| `/api/forecast/compute` | Logistic-growth model per zone+species; upserts ForecastSnapshot | Neon |
| Vercel Cron | Fires `/api/forecast/compute` at 06:00 UTC daily | `/api/forecast/compute` |

## Auth rules

**Deferred for the demo deploy.** Phase 5 ships with open routes — no JWT validation, no role checks. The plan below describes the post-demo Clerk integration.

| Role | Can call |
|---|---|
| `worker` | `GET /api/zones`, `POST /api/detections`, `GET /api/tasks` (own), `PATCH /api/tasks/:id`, `POST /api/tasks/:id/log` |
| `leader` | All of the above + `POST /api/floor-plan/upload`, `POST /api/tasks`, `GET /api/forecast`, `GET /api/detections` (all) |
| Internal (cron) | `POST /api/forecast/compute` (shared secret header) |
