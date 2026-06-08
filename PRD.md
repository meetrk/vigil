# Vigil — Product Requirements Document

**Version:** 1.0 | **Status:** Approved (Phase 2) | **Repo:** https://github.com/meetrk/vigil

---

## 1. Background & Problem

German greenhouse farms — typically 400–700 plant rows per greenhouse — rely on human scouts to walk every row and spot pest outbreaks. Four problems, ordered by the immediate value Vigil delivers:

### P1 — Detection depends on one person *(solved day one)*
One scout, 700 rows, twice a week. If she's sick or misses a section, the farm loses weeks of detection time. No specialist knowledge is transferable.
- **Vigil fit:** Any worker can detect and log with AI assistance. Detection is no longer a single point of failure.
- **Win-win:** Farmer reduces operational risk; workers need no specialist training; detection quality compounds over time.
- **Weakness:** Requires workers to use the app on every walk. Value of AI depends on photo quality and model accuracy.

### P2 — No spatial history of pests *(solved day one)*
No record of what was found where, when, or whether treatment worked. Every walk starts from zero.
- **Vigil fit:** Every detection is geotagged to a zone. Dashboard shows detection map, treatment history, spread forecast per zone.
- **Win-win:** Leader makes data-driven decisions; patterns surface across weeks without extra effort.
- **Weakness:** Value is low until detections accumulate (first 2–4 weeks).

### P3 — Compliance with new EU spray-log law *(solved with a small addition)*
From 2026, every spray event must log zone, product, dose, EPPO code, BBCH stage, operator name — digitally by 2027. Most farms are still on paper.
- **Vigil fit:** TreatmentLog already captures zone, operator, timestamp. Adding product/dose/EPPO fields makes it a compliant spray log. No hardware partnership needed — manual entry is sufficient.
- **Win-win:** Farmer avoids fines. Vigil becomes the tool they legally have to buy anyway.
- **Weakness:** Must keep BVL-authorised product list current. Requires adding EPPO/BBCH fields to the treatment log form.

### P4 — Pesticide overuse *(improved indirectly)*
Blanket spraying entire compartments because there is no precise outbreak map. Average €3/m², €240k/year for an 8ha farm.
- **Vigil fit:** Early detection → smaller outbreak → less product needed. Zone-specific tasks enable compartment-level targeting instead of whole-house spray.
- **Win-win:** Farmer saves money; retailer residue pressure easier to meet; environmental compliance improves.
- **Weakness:** Vigil does not control sprayers. Pesticide reduction is a claimed outcome — requires a season of field data to prove.

---

**Vigil** solves this with two tightly coupled products:

- **Worker iOS app** — scouts photograph suspected pests, AI suggests the species, the worker confirms, everything is logged with a precise location (QR/numbered tag on the row).
- **Leader dashboard** — the leader sees a live floor plan of the greenhouse with all detections pinned to zones, a spatial heatmap, a temporal forecast ("X days until Botrytis crosses economic threshold in Row 14"), and a task-assignment tool to close the loop.

---

## 2. Users & Personas

### Persona A — The Leader (dashboard user)

- **Role:** Farm owner, head agronomist, or designated pest-management responsible
- **Device:** Desktop/laptop browser
- **Goal:** Know where outbreaks are right now, predict where they'll be next week, order treatments efficiently
- **Key pain:** Currently relies on verbal/WhatsApp reports from workers — patchy, delayed, no map
- **Success:** Opens dashboard in the morning, sees the overnight detection map, identifies two high-risk rows, assigns spray tasks to two workers — all in under 2 minutes

### Persona B — The Worker (iOS app user)

- **Role:** Greenhouse scout or general farm worker
- **Device:** iPhone (iOS 17+)
- **Goal:** Log what they find, complete assigned treatments, spend as little time on admin as possible
- **Key pain:** Currently writes detections in a paper notebook or WhatsApp message; location is imprecise
- **Success:** Spots a suspicious patch, opens app, takes a photo, confirms the AI suggestion, records a 10-second voice note, taps log — done in under 30 seconds without stopping their walk

---

## 3. Core Flows

### Flow 1 — Worker: Scout & Log a Detection

1. Worker opens the iOS app → sees **Assignment list** (rows assigned for today, sorted by risk score)
2. Taps a row → **QR Scan screen** appears
3. Worker scans the QR code / numbered tag mounted at the row entrance (or types the row number manually as fallback)
4. App resolves the tag to a `Zone` record via `GET /api/zones?tag_code=...` → **Live Walk** screen opens with zone label in header
5. Worker walks the row; spots something → taps the camera button → **Camera view** opens
6. Worker photographs the plant/pest → Core ML model runs on-device, returns top-3 pest/disease candidates with confidence scores
7. **Pest Sheet** slides up showing top-3 candidates (name, confidence bar, Latin name, recommended action)
8. Worker taps one to confirm (or taps "None of these" → free-text input)
9. Worker optionally taps the microphone → records a voice note (max 30 s) → taps stop
10. Worker taps **"Log & Continue"** → app calls `POST /api/detections` with photo, voice note, zone ID, confirmed species, confidence, severity
11. Success toast appears → worker continues walking; detection is immediately visible on the dashboard

### Flow 2 — Worker: Complete an Assigned Task

1. Worker taps **Tasks tab** → sees treatment tasks assigned by the leader
2. Each task shows: zone, pest, product (e.g. "Fungicide X"), priority (urgent/normal), who assigned it
3. Worker taps task → **Task Detail** opens → taps "Start Task" → task status updates to `in_progress`
4. Worker navigates to the zone (QR scan to confirm arrival optional but recommended)
5. Worker applies the treatment → taps **"Log Treatment"** → optional photo → taps submit
6. `POST /api/tasks/:id/log` called → task marked `completed` → disappears from active list on next refresh

### Flow 3 — Leader: Upload Floor Plan & Get the Map

1. Leader opens dashboard → navigates to **Floor Plan** section
2. Drags in a top-view photograph of the greenhouse (JPG/PNG, overhead angle)
3. Dashboard calls `POST /api/floor-plan/upload` → image stored in Vercel Blob
4. Server sends image to a vision model via Vercel AI Gateway → model extracts row/zone polygon layout
5. Returned polygons rendered as a **game-like 2D grid** (dark background, neon zone outlines, row labels) — think a simplified top-down game map, not a technical CAD drawing
6. Zones saved to DB; from this point, all detections and tasks are pinned to zones on this map

### Flow 4 — Leader: Review Detections & Forecast

1. Leader opens **Overview** → sees stat cards (total detections, active hotspots, tasks pending, rows scouted today) and a live worker feed (detections from the last hour with worker name, species, zone, risk level)
2. Leader clicks a zone on the floor plan → **Zone Detail** panel opens showing:
   - Detection timeline (30-day scatter chart, risk levels as dots)
   - Current risk score (0–100)
   - Species breakdown (% Botrytis, % Spider Mites, etc.)
   - Treatment history
3. Leader opens **Forecast** view → sees:
   - Per-disease cards: "Botrytis in Row 14 — **4 days** until economic threshold" with trend arrow
   - Spatial heatmap overlaid on the floor plan (red = critical, amber = watch, green = clear)

### Flow 5 — Leader: Assign a Treatment Task

1. From Forecast or Zone Detail, leader clicks **"Assign Task"**
2. **Task composer** opens:
   - Zone pre-populated (or picker for the floor plan)
   - Pest/issue dropdown (Botrytis, Spider Mites, Whitefly, Aphids, Other)
   - Treatment dropdown (Fungicide spray, Biocontrol release, Manual removal, Irrigation adjust)
   - Worker dropdown (list of workers on the farm)
   - Priority: Urgent / Normal
3. Leader clicks **"Assign"** → `POST /api/tasks` → toast confirmation → task appears in the worker's Tasks tab immediately

---

## 4. Data Model (summary — see `DATA_MODEL.md` for full ER diagram)

| Entity | Key fields | Notes |
|---|---|---|
| `Farm` | id, name, owner_user_id | Top-level tenant. One farm per deployment for MVP. |
| `User` | id, clerk_id, role (`leader`\|`worker`), farm_id | Role stored in Clerk public metadata, mirrored here. |
| `Greenhouse` | id, farm_id, name | A farm may have multiple greenhouses. |
| `FloorPlan` | id, greenhouse_id, blob_url, created_at | The uploaded image. One active plan per greenhouse. |
| `Zone` | id, greenhouse_id, floor_plan_id, tag_code, label, x, y, w, h | Rows/sections. `tag_code` matches the physical QR/number tag. |
| `Detection` | id, zone_id, confirmed_by (user_id), species, confidence, severity (`low`\|`medium`\|`high`), photo_url, voice_note_url, ts | Core logging record. |
| `TreatmentTask` | id, zone_id, assigned_to (user_id), assigned_by (user_id), pest, product, priority (`urgent`\|`normal`), status (`pending`\|`in_progress`\|`completed`) | Leader → worker task. |
| `TreatmentLog` | id, task_id, applied_by (user_id), zone_id, photo_url, ts | Worker's completion record. |
| `ForecastSnapshot` | id, zone_id, species, threshold_eta (days), computed_at | Output of the logistic-growth model. One row per zone+species, upserted on each compute run. |

---

## 5. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| iOS app | SwiftUI + Core ML | Native iOS 17+. On-device ML inference. |
| Web dashboard | Next.js 15 App Router | Server components, server actions, route handlers. |
| Database | Neon Postgres (Vercel Marketplace) | Drizzle ORM for schema + queries. |
| Auth | Clerk (Vercel Marketplace) | Roles: `leader`, `worker`. JWT attached to every API call. |
| Media storage | Vercel Blob | Photos and voice notes. Paths: `detections/photos/`, `detections/voice/`, `tasks/logs/`. |
| AI — floor plan | Vercel AI Gateway → vision model | Route handler sends uploaded image; model returns zone polygons. |
| AI — pest ID | Core ML on-device | PlantVillage-derived MobileNetV2 `.mlpackage`. Top-3 predictions. |
| Forecast | Logistic-growth model | Runs server-side on detection ingest + daily Vercel Cron at 06:00 UTC. |
| Prototype | HTML/JS (no build step) | In `prototype/` — shares localStorage between worker and dashboard tabs for demo. |

---

## 6. API Contract (MVP routes)

All routes require a valid Clerk JWT in `Authorization: Bearer <token>` unless marked public.

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/floor-plan/upload` | leader | Multipart: `image` file. Uploads to Blob, calls AI Gateway, persists `FloorPlan` + `Zone` rows. Returns `{ floorPlanId, zones[] }`. |
| `GET` | `/api/zones` | any | Query: `?tag_code=`. Returns the matching `Zone` record. Used by iOS to resolve a scanned tag. |
| `POST` | `/api/detections` | worker | Multipart: `photo`, `voice_note` (optional), `zone_id`, `species`, `confidence`, `severity`. Returns `{ id, photoUrl, voiceNoteUrl }`. |
| `GET` | `/api/detections` | any | Query: `?since=` (ISO timestamp), `?zone_id=`. Returns detection list for the feed. |
| `POST` | `/api/tasks` | leader | JSON: `zone_id`, `pest`, `product`, `assigned_to`, `priority`. Returns `{ id }`. |
| `GET` | `/api/tasks` | any | Worker sees own tasks; leader sees all. Returns task list. |
| `PATCH` | `/api/tasks/:id` | worker\|leader | JSON: `status`. Updates task status. |
| `POST` | `/api/tasks/:id/log` | worker | Multipart: `photo` (optional). Inserts `TreatmentLog`, marks task `completed`. |
| `POST` | `/api/forecast/compute` | internal | Triggered by detection ingest + cron. Runs logistic-growth model, upserts `ForecastSnapshot`. |
| `GET` | `/api/forecast` | any | Returns latest `ForecastSnapshot` rows for the farm, grouped by zone. |
| `POST` | `/api/environment/ingest` | internal | Farm climate system pushes readings. Inserts `EnvironmentReading` row. Demo: seeded with dummy data. |
| `GET` | `/api/environment/latest` | any | Returns most recent reading per greenhouse. Used by dashboard sensor cards. |

---

## 7. Forecast Model

### Current (MVP) — Logistic growth

**Algorithm:** Logistic growth per disease per zone.

```
N(t) = K / (1 + ((K - N0) / N0) * exp(-r * t))
```

**Parameters:**
- `N0` — current severity score in zone: sum of `(low=1, medium=3, high=5)` across recent detections for that species
- `K` — economic threshold (hardcoded per species for MVP):
  - Botrytis: 10, Spider Mites: 15, Whitefly: 12, Aphids: 8, default: 10
- `r` — growth rate per day (hardcoded per species):
  - Botrytis: 0.15, Spider Mites: 0.20, Whitefly: 0.18, Aphids: 0.22, default: 0.15

**Output:** Solve for `t` when `N(t) ≥ K` → `threshold_eta` in whole days. If `N0 ≥ K` already, `threshold_eta = 0` (threshold exceeded).

### Next (Post-MVP) — Environmental sensor integration

The dashboard already surfaces live environmental readings (temperature, humidity, CO2, light, soil moisture, airflow, leaf temperature). For demo these are seeded as dummy data. In production, readings are fetched from the farm's existing climate control system (Priva, Ridder, Hoogendoorn, or custom SCADA) via a farm-specific API adapter.

**New entity: `EnvironmentReading`**

| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| greenhouse_id | uuid FK | Sensors are typically per greenhouse, not per zone |
| temperature | float | °C — air temperature |
| humidity | float | % RH — relative humidity |
| co2 | float | ppm |
| light | float | µmol/m²/s (PAR) |
| soil_moisture | float | % volumetric |
| airflow | float | m/s |
| leaf_temp | float | °C |
| ts | timestamp | Reading timestamp |
| source | text | `"priva"` \| `"ridder"` \| `"manual"` \| `"demo"` |

**New API routes:**

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/environment/ingest` | internal | Farm system pushes readings on a schedule. Inserts `EnvironmentReading` row. |
| `GET` | `/api/environment/latest` | any | Returns most recent reading per greenhouse for dashboard sensor cards. |

**Forecast model upgrade (ML phase):**

Environmental factors will replace the hardcoded growth rate `r` with a model-predicted value. Key known relationships:

| Factor | Disease | Risk direction |
|---|---|---|
| Humidity > 85% RH | Botrytis | ↑ strong |
| Airflow < 0.3 m/s | Botrytis | ↑ moderate |
| Temp 18–25°C | Spider Mites | ↑ strong |
| Low light (< 100 µmol) | Botrytis | ↑ moderate |
| CO2 > 1200 ppm | All fungal | ↑ weak |

The MVP logistic model remains unchanged. The ML model replaces `r` with a per-zone, per-species prediction trained on historical `(EnvironmentReading, Detection)` pairs once enough field data is collected (target: one full growing season).

---

## 8. Design Language

### iOS app (worker)
- Dark theme: background `#080D09`, accent green `#4ADE80`, red `#FF5C5C`, amber `#FFB23E`
- iOS-native feel: notch/Dynamic Island aware, safe area insets, bottom home indicator
- Font: SF Pro (system default) — no custom fonts
- Animations: smooth modal slides, pulse for recording state, scan frame animation for QR
- Reference: `~/vibes/Development/stt-worker-app/index.html`

### Web dashboard (leader)
- Light theme: header `#004C22` (dark green), body backgrounds cream/off-white, accent amber `#FEA619`, red `#BA1A1A`
- Typography: Playfair Display for section headings (serif), Inter/system for body
- Layout: sidebar navigation (5 items), main content area, right panels for detail/drill-down
- Map/grid: dark background (`#1A1A2E`), zone outlines neon green `#4ADE80`, labels white
- Reference: `~/vibes/Development/stt-worker-app/dashboard.html`

---

## 9. Success Criteria

| Criterion | Measurement |
|---|---|
| Worker detection speed | Worker can photograph, confirm, and log a detection in ≤ 30 seconds end-to-end |
| Leader task assignment speed | Leader can go from opening the dashboard to assigning a treatment task in ≤ 2 minutes |
| Floor plan upload | Upload + AI zone extraction + grid render completes in ≤ 20 seconds |
| Forecast accuracy (qualitative) | `threshold_eta` moves in the correct direction when new high-severity detections are added |
| Detection latency | New detection appears in the dashboard live feed within ≤ 5 seconds of iOS submission |

---

## 10. Out of Scope for MVP

- Multi-tenant SaaS (multiple farms, billing, org management)
- German localisation (English-only for MVP; i18n post-MVP)
- Offline-first / background sync on iOS
- Leader-facing iOS app (dashboard is web-only for MVP)
- Live environmental sensor integration (API adapters for Priva/Ridder/Hoogendoorn — demo uses seeded dummy data; see §7 for design)
- Drone or automated scouting
- Push notifications (polling only for MVP)
- Efficacy scoring (before/after disease suppression metrics — exists in prototype but no real model)

---

## 11. Phase Map (for issue context)

| Phase | Issues | What gets built |
|---|---|---|
| 1 | #1 | Project scaffold, directory structure, Space Map row |
| 2 | #2 | This PRD |
| 3 | #3, #4 | Architecture + ER Mermaid diagrams, Notion project page |
| 4 | #5–#12 | Functional HTML prototype (worker + dashboard, shared localStorage) |
| 5 | #13–#19 | Real Next.js app: auth, DB, APIs, floor plan, forecast, dashboard UI, Vercel deploy |
| 6 | #20–#26 | Real SwiftUI iOS app: auth, camera, Core ML, QR scan, detection + task submission, TestFlight |

Each phase ends with a **hard gate** — a HITL checkpoint issue (#1, #2, #3, #12, #19, #26) that requires human approval before the next phase starts.

---

## 12. Conventions for Agents Working on Issues

When implementing any issue in this repo:

1. **Read this PRD first** — understand the product before touching code.
2. **Read `ARCHITECTURE.md`** for the system diagram and component boundaries.
3. **Read `DATA_MODEL.md`** for the Drizzle schema before writing any DB query.
4. **Match the design language** — dark theme for iOS, light/cream theme for dashboard (see Section 8).
5. **Phase 4 (prototype):** no backend — use `localStorage` only. The `vigil_flags`, `vigil_tasks`, `vigil_zones`, and `vigil_treatment_logs` keys are the shared state between the worker and dashboard HTML files.
6. **Phase 5 (web):** every route handler must validate the Clerk JWT and check the user's `role` before returning data. A worker must never read another farm's data.
7. **Phase 6 (iOS):** all API calls go through `APIClient` (defined in issue #20). Never call URLs directly.
8. **PR titles:** `[Phase N] <issue title>` — match the issue title exactly.
9. **Reference issues by number** in PR descriptions (e.g. `Closes #7`).
10. **Do not start a phase** if its predecessor HITL checkpoint issue is still open.
