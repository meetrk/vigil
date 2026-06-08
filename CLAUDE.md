# Vigil

Greenhouse pest detection & response platform for German farms.

**Status:** `wip` | **Stack:** Next.js 15 App Router + React 19 + Drizzle/Neon + Clerk + Vercel Blob (web & backend) · Capacitor 6 (iOS/Android shell wrapping the web build)

> Original plan called for a native SwiftUI + Core ML app. Reality shipped as a Capacitor wrapper around the Next.js app — one codebase, one backend, two viewports. A separate native client would be a *new* app under `vigil-app/apps/` consuming `@vigil/api`.

---

## Prior art (do not overwrite)

| Asset | Path |
|---|---|
| Worker iOS prototype (3 screens) | `~/vibes/Development/stt-worker-app/index.html` |
| Dashboard prototype (5 views) | `~/vibes/Development/stt-worker-app/dashboard.html` |
| Pitch decks | `~/vibes/Content/stt-pitch/` |
| Old standalone dashboard scaffold | `vigil-web/` (superseded — see below) |

---

## Folder map

| Path | Contents |
|---|---|
| `PRD.md` | Product requirements |
| `ARCHITECTURE.md` | System diagram + component table |
| `DATA_MODEL.md` | ER diagram |
| `DASHBOARD_DESIGN_SPEC.md` | Leader dashboard visual + interaction spec |
| `IOS_DESIGN_SPEC.md` | Worker mobile spec |
| `prototype/` | Functional HTML prototype — fork of stt-worker-app |
| `vigil-app/` | **Live monorepo** (Turborepo + npm workspaces). See structure below. |
| `vigil-web/` | Earlier standalone dashboard scaffold — superseded by `vigil-app/apps/web`. Keep for reference only. |
| `vigil-ios/` | Legacy SwiftUI scaffold from the original plan. Not active. |

### `vigil-app/` monorepo

```
apps/
  web/    @vigil/web    Next.js 15 + React 19. Hosts /dashboard, /worker, and every app/api/* route handler. This is the backend.
  mobile/ @vigil/mobile Capacitor 6 shell (iOS + Android) wrapping the deployed web build.
packages/
  api/    @vigil/api    Typed fetch client over NEXT_PUBLIC_APP_URL — single source of API call signatures.
  types/  @vigil/types  Shared TS interfaces (Detection, Zone, TreatmentTask, …). The contract.
  db/     @vigil/db     Drizzle schema + client + seed against Neon Postgres.
```

---

## Phase gates

Each phase requires explicit approval before the next starts.

1. **Phase 1** — scaffold (this file + stubs) ✅
2. **Phase 2** — PRD.md ✅
3. **Phase 3** — ARCHITECTURE.md + DATA_MODEL.md + Notion page ✅
4. **Phase 4** — functional prototype (worker + dashboard HTML) ✅
5. **Phase 5** — `vigil-app/apps/web` (Next.js + Neon + Clerk, Vercel deploy) — in progress
6. **Phase 6** — native mobile (currently delivered as `apps/mobile` Capacitor shell; true SwiftUI client deferred)

---

## Key decisions

| Decision | Choice |
|---|---|
| Detection | Hybrid: AI suggests top-3, worker confirms |
| Location | QR / numbered tags on rows |
| Media | Photos + voice notes |
| Forecast | Spatial heatmap + time-to-threshold (logistic-growth model) |
| Floor plan | Upload top-view image → vision model (AI Gateway) → game-like grid |
| Auth | Clerk (leader / worker roles) |
| Storage | Vercel Blob (photos + voice notes) |
| DB | Neon Postgres + Drizzle |
