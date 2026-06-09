# Vigil

Greenhouse pest detection & response platform for German farms.

**Status:** `wip` | **Stack:** SwiftUI + Core ML (iOS), Next.js App Router + Neon (web)

---

## Prior art (do not overwrite)

| Asset | Path |
|---|---|
| Worker iOS prototype (3 screens) | `~/vibes/Development/stt-worker-app/index.html` |
| Dashboard prototype (5 views) | `~/vibes/Development/stt-worker-app/dashboard.html` |
| Pitch decks | `~/vibes/Content/stt-pitch/` |

---

## Folder map

| Path | Contents |
|---|---|
| `PRD.md` | Product requirements (Phase 2) |
| `ARCHITECTURE.md` | Mermaid system diagram (Phase 3) |
| `DATA_MODEL.md` | Mermaid ER diagram (Phase 3) |
| `prototype/` | Functional HTML prototype — fork of stt-worker-app (Phase 4) |
| `vigil-web/` | Next.js App Router dashboard (Phase 5) |
| `vigil-ios/` | SwiftUI iOS app (Phase 6) |

---

## Phase gates

Each phase requires explicit approval before the next starts.

1. **Phase 1** — scaffold (this file + stubs) ✅
2. **Phase 2** — PRD.md
3. **Phase 3** — ARCHITECTURE.md + DATA_MODEL.md + Notion page
4. **Phase 4** — functional prototype (worker + dashboard HTML)
5. **Phase 5** — vigil-web (Next.js + Neon, Vercel deploy — auth deferred)
6. **Phase 6** — vigil-ios (SwiftUI + Core ML, TestFlight)

---

## Key decisions

| Decision | Choice |
|---|---|
| Detection | Hybrid: AI suggests top-3, worker confirms |
| Location | QR / numbered tags on rows |
| Media | Photos + voice notes |
| Forecast | Spatial heatmap + time-to-threshold (logistic-growth model) |
| Floor plan | Upload top-view image → vision model (AI Gateway) → game-like grid |
| Auth | **Deferred for demo** — no auth on Phase 5 deploy; Clerk (leader / worker roles) planned post-demo |
| Storage | Vercel Blob (photos + voice notes) |
| DB | Neon Postgres + Drizzle |
