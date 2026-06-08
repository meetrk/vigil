# Vigil — Architecture

Greenhouse pest detection & response. One backend, two clients (leader dashboard + worker mobile shell).

## System diagram

```mermaid
flowchart LR
  subgraph Clients
    Dash["Leader dashboard<br/>(Next.js pages /dashboard)"]
    Worker["Worker UI<br/>(Next.js pages /worker)"]
    Mobile["@vigil/mobile<br/>Capacitor iOS/Android shell<br/>(wraps the web build)"]
  end

  subgraph Monorepo["vigil-app/ — Turborepo + npm workspaces"]
    direction TB
    APIpkg["@vigil/api<br/>typed fetch client"]
    Types["@vigil/types<br/>shared interfaces"]
    DB["@vigil/db<br/>Drizzle schema + client"]
    WebApp["@vigil/web (Next.js 15, React 19)<br/>app/api/* route handlers"]
  end

  subgraph External
    Neon[(Neon Postgres)]
    Blob[(Vercel Blob<br/>photos + voice notes)]
    Clerk["Clerk auth<br/>(leader / worker)"]
    Gateway["Vercel AI Gateway<br/>(floor-plan vision + species ID)"]
  end

  Dash --> APIpkg
  Worker --> APIpkg
  Mobile --> WebApp
  APIpkg -->|HTTP /api/*| WebApp
  WebApp --> DB --> Neon
  WebApp --> Blob
  WebApp --> Clerk
  WebApp --> Gateway
```

## Components

| Package | Role |
|---|---|
| `apps/web` (`@vigil/web`) | Next.js 15 App Router. Hosts both the leader dashboard (`/dashboard`) and the worker UI (`/worker`). Owns every API route under `app/api/*`. This is the backend. |
| `apps/mobile` (`@vigil/mobile`) | Capacitor 6 shell for iOS/Android. Wraps the deployed web build in a WebView — not a native SwiftUI app. No standalone backend, no native UI layer. |
| `packages/api` (`@vigil/api`) | Typed fetch client over `NEXT_PUBLIC_APP_URL`. Single source of API call signatures for every client. |
| `packages/types` (`@vigil/types`) | Shared TS interfaces (`Detection`, `Zone`, `TreatmentTask`, `TreatmentLog`, `ForecastSnapshot`, plus `*Create` inputs and `*Response` outputs). The contract. |
| `packages/db` (`@vigil/db`) | Drizzle schema, client, seed. Consumed by route handlers in `apps/web`. |

## API surface (today)

Route handlers in `apps/web/app/api/`:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/detections?since&zone_id` | List detections |
| POST | `/api/detections` | Worker confirms detection |
| GET | `/api/zones?tag_code=` | Resolve QR/tag → zone |
| GET | `/api/tasks?assigned_to=` | Worker task list |
| POST | `/api/tasks` | Leader assigns task |
| PATCH | `/api/tasks/[id]` | Update task status |
| POST | `/api/tasks/[id]/log` | Worker logs treatment |
| GET | `/api/forecast` | Latest forecast snapshots |
| POST | `/api/forecast/compute` | Re-run logistic-growth forecast |
| POST | `/api/floor-plan/upload` | Upload top-view image → Blob → vision parse |

## Deployment

- **Hosting:** Vercel (Fluid Compute, Next.js 15).
- **DB:** Neon Postgres via Drizzle.
- **Storage:** Vercel Blob for photos and voice notes.
- **Auth:** Clerk, roles `leader` / `worker`.
- **Mobile distribution:** `cap sync` packages the web build; iOS via TestFlight, Android via internal track.

## Key invariants

1. **One backend.** All persistence and integrations live behind `apps/web/app/api/*`. No client talks to Neon, Blob, Clerk, or the AI Gateway directly.
2. **Contract = `@vigil/types` + `@vigil/api`.** Any new endpoint or field lands in these packages first; UIs consume them by import, never by hand-written fetch.
3. **Mobile is a wrapper, not a peer.** Treat the Capacitor shell as another viewport of the web app, not a separate client. If we ever need a true native UI, it becomes a new app under `apps/` that consumes `@vigil/api` over HTTP.
