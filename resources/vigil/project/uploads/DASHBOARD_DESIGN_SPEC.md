# Vigil Leader Dashboard — Design Specification

**Product:** Vigil Leader Dashboard
**Platform:** Web (desktop-first, 1280 px min-width; tablet supported at 1024 px)
**Stack:** Next.js 15 App Router
**Audience:** Farm leader / head agronomist — analytical, not tech-averse, works at a desk in the morning and on a tablet in the greenhouse

---

## Design Principles

1. **Data-forward** — the map and numbers are the hero. Chrome is minimal.
2. **Spatial thinking** — the floor plan is always available. Every piece of data anchors to a zone.
3. **Morning-briefing flow** — the leader opens the dashboard once in the morning, scans overnight activity, makes decisions, assigns tasks. Design for that rhythm.
4. **Premium but not corporate** — serif headings, warm cream tones, botanical undertones. Feels like a precision instrument, not enterprise software.
5. **Density over simplicity** — leaders want more information, not less. Don't hide data behind toggles.

---

## Design Tokens

### Colors

| Token | Hex | Usage |
|---|---|---|
| `bg-page` | `#F5F0E8` | Page background (warm cream) |
| `bg-surface` | `#FFFFFF` | Cards, panels |
| `bg-surface-2` | `#F9F5EE` | Subtle card backgrounds, zebra rows |
| `bg-sidebar` | `#004C22` | Left sidebar (dark forest green) |
| `sidebar-text` | `#C8E6C9` | Sidebar nav labels |
| `sidebar-active` | `#FFFFFF` | Active nav item text |
| `sidebar-active-bg` | `#00321600` | Active indicator — left border only |
| `accent-amber` | `#FEA619` | Primary CTAs, highlights, tags |
| `accent-amber-light` | `#FFF3DC` | Amber chip backgrounds |
| `risk-red` | `#BA1A1A` | Critical risk, alerts |
| `risk-red-light` | `#FFDAD6` | Red chip backgrounds |
| `risk-amber` | `#E07B00` | Medium risk |
| `risk-amber-light` | `#FFEDCC` | Amber chip backgrounds |
| `risk-green` | `#1B6B35` | Low risk, clear |
| `risk-green-light` | `#D4EDDA` | Green chip backgrounds |
| `text-primary` | `#1A1A1A` | Headings, body |
| `text-secondary` | `#5A6B5C` | Labels, metadata, captions |
| `text-dim` | `#9AA89B` | Placeholders, disabled |
| `border` | `#E2DDD4` | Card borders, dividers |
| `border-strong` | `#C8C0B0` | Table borders, section dividers |
| `map-bg` | `#0D1A0F` | Floor plan background |
| `map-zone-outline` | `#4ADE80` | Zone borders on map |
| `map-zone-label` | `#FFFFFF` | Zone labels on map |
| `map-hotspot-red` | `#FF5C5C` | Critical zone fill on map |
| `map-hotspot-amber` | `#FFB23E` | Warning zone fill on map |
| `map-hotspot-clear` | `#1E3A20` | Clear zone fill on map |

### Typography

| Style | Font | Size | Weight | Usage |
|---|---|---|---|---|
| `display` | Playfair Display | 32 px | Bold | Page hero titles |
| `heading-lg` | Playfair Display | 24 px | Bold | Section titles, panel headers |
| `heading-md` | Playfair Display | 18 px | Semibold | Card titles, subsections |
| `heading-sm` | Inter | 14 px | Semibold | Table headers, labels |
| `body-lg` | Inter | 16 px | Regular | Body copy |
| `body` | Inter | 14 px | Regular | Standard body, table cells |
| `body-sm` | Inter | 12 px | Regular | Metadata, timestamps, captions |
| `mono` | JetBrains Mono | 13 px | Regular | Tag codes, numbers, coordinates |
| `stat` | Playfair Display | 36 px | Bold | KPI numbers in stat cards |
| `stat-sm` | Playfair Display | 24 px | Bold | Secondary stat numbers |

### Spacing (8-px grid)

`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 80 px`

### Radius

| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 4 px | Badges, pills, small chips |
| `radius-md` | 8 px | Cards, inputs, buttons |
| `radius-lg` | 12 px | Panels, modals, sidebars |
| `radius-xl` | 16 px | Large modals, floating panels |

### Shadows

| Token | Value | Usage |
|---|---|---|
| `shadow-card` | `0 1px 4px rgba(0,0,0,0.08)` | Standard cards |
| `shadow-panel` | `0 4px 24px rgba(0,0,0,0.12)` | Floating panels, modals |
| `shadow-sidebar` | `2px 0 16px rgba(0,0,0,0.15)` | Left sidebar |

---

## Layout Structure

```
┌─────────┬──────────────────────────────────────────────┐
│         │  Top bar (farm name + user avatar)            │
│ Sidebar │────────────────────────────────────────────── │
│ 240 px  │                                               │
│         │  Main content area (flex, fills remaining)    │
│         │                                               │
│         │  Optionally: Right detail panel (360 px)     │
│         │  slides in over content                       │
└─────────┴──────────────────────────────────────────────┘
```

### Sidebar (240 px, fixed)

Background: `bg-sidebar` (`#004C22`)

**Top:**
- Vigil logo + wordmark (white), 24 px top padding
- Farm name below logo (`sidebar-text`, `body-sm`)

**Navigation items (vertical list, 48 px tall each):**
```
  Overview
  Floor Plan
  Forecast
  Campaigns
  Action History
  ─────────────
  Settings
```

- Default: `sidebar-text`, `body`, 16 px left padding
- Active: `sidebar-active` (white), 3 px left accent bar (`accent-amber`), `bg-sidebar` slightly lighter
- Hover: `sidebar-text` at 100% opacity, slight bg shift
- Icons: 20×20 px, left of label, matching text color

**Bottom:**
- Worker count online: "● 3 workers active" (`body-sm`, `risk-green-light`)
- Sign-out link at very bottom

### Top Bar (64 px, fixed)

Background: `bg-surface`, `border-bottom`: 1 px `border`

```
[Vigil] Greenhouse A · Summer 2025       [🔔 3]  [👤 Leader]
```

- Left: breadcrumb — current page name
- Right: notification bell with unread badge + user avatar + name
- Notification bell opens a right-side drawer: list of unread alerts (new detections, high-risk, task completed)

---

## Pages

---

### 1. Overview

**Purpose:** Morning briefing. See overnight activity, current risk, and live worker status at a glance.

**URL:** `/dashboard`

**Layout:**
```
Stat cards row (4 cards)
──────────────────────────────────────────
[  Floor Plan Heatmap  ]  [ Live Feed  ]
[  (60% width)         ]  [ (40% width)]
──────────────────────────────────────────
[ Risk Ranking (table) ]  [ Today's Tasks]
```

---

**Stat Cards (row of 4):**

Each card: `bg-surface`, `radius-md`, `shadow-card`, 24 px padding

```
┌────────────────┐  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐
│ Total          │  │ Active         │  │ Tasks          │  │ Rows           │
│ Detections     │  │ Hotspots       │  │ Pending        │  │ Scouted        │
│                │  │                │  │                │  │                │
│    142         │  │    12          │  │    4           │  │  84/100        │
│                │  │                │  │                │  │                │
│ ↑ 23 today     │  │ ↑ 2 overnight  │  │ 1 urgent       │  │ 84%            │
└────────────────┘  └────────────────┘  └────────────────┘  └────────────────┘
```

- Stat number: `stat` style, `text-primary`
- Label: `heading-sm`, `text-secondary`, uppercase
- Delta line: `body-sm`, `risk-red` for increase / `risk-green` for decrease

---

**Floor Plan Heatmap (60%):**

- Dark map background (`map-bg`)
- Zone grid rendered from DB zones (x, y, w, h percentages)
- Zone fill colors by risk: `map-hotspot-red` / `map-hotspot-amber` / `map-hotspot-clear`
- Zone labels: `map-zone-label`, `body-sm`, centered in zone
- Clicking a zone → opens Zone Detail right panel
- Legend: bottom-left, 3 chips (Critical / Watch / Clear)
- "View full floor plan →" link bottom-right

---

**Live Worker Feed (40%):**

Header: "Live Detections" + green pulse dot if workers active

Detection feed item:
```
┌────────────────────────────────────────┐
│ 🔴 HIGH   Botrytis cinerea             │
│           Row 14 · 46m · Plant 23      │
│           Anna K.  ·  2 min ago        │
└────────────────────────────────────────┘
```

- Risk pill colored by severity
- Species name: `heading-sm`
- Location + worker + time: `body-sm`, `text-secondary`
- Clicking item → opens Zone Detail for that zone
- Auto-refreshes every 10s (new items slide in from top)
- Max 8 items visible, scrollable

---

**Risk Ranking Table (bottom left):**

| Rank | Zone | Risk Score | Top Pest | Trend | Action |
|---|---|---|---|---|---|
| 1 | Row 42 | 87/100 🔴 | Botrytis | ↑ +12% | Assign task |
| 2 | Row 14 | 78/100 🔴 | Spider Mites | ↑ +8% | Assign task |
| 3 | Row 9 | 61/100 🟡 | Whitefly | → 0% | View |

- Table: `bg-surface`, full border, `radius-md`
- Risk score: colored badge
- Trend: `risk-red` for positive (getting worse), `risk-green` for negative (improving)
- "Assign task" opens Task Composer for that zone

---

**Today's Tasks (bottom right):**

Compact task list:
```
● Row 14  Fungicide spray  [Anna K.]  PENDING
● Row 9   Biocontrol       [Boris M.] IN PROGRESS
✓ Row 22  Irrigation       [Anna K.]  DONE
```

- Status dot colored by status
- "View all →" link to Campaigns page

---

### 2. Floor Plan

**Purpose:** The primary spatial view. Upload greenhouse layout, view all detections pinned to zones.

**URL:** `/dashboard/floor-plan`

**Layout:**
- Full-width map takes 70% of content area
- Right panel (30%) shows zone list + controls

---

**Upload State (no floor plan yet):**
```
┌──────────────────────────────────────────┐
│                                           │
│       📐                                 │
│  Drop your greenhouse top-view photo     │
│  JPG or PNG · Overhead angle              │
│                                           │
│  [  Browse files  ]                      │
│                                           │
│  After upload, our AI will extract       │
│  your row layout automatically.          │
│                                           │
└──────────────────────────────────────────┘
```

- Dashed border, `border-strong`, `radius-lg`
- Drag-over state: `accent-amber-light` bg, amber dashed border
- Processing state: shimmer overlay + "Analysing floor plan… (this takes ~15s)"
- Progress: animated dashed border traces the rectangle

---

**Active Floor Plan view:**

- Map fills the left panel (dark bg `map-bg`)
- Zones rendered as labeled rectangles, colored by current risk
- Zoom: scroll to zoom, drag to pan
- Zone tooltip on hover: zone name, top pest, risk score
- Zone click: opens Zone Detail right panel

**Right controls panel:**
- "Re-upload plan" button (ghost)
- Layer toggles: "Show detections" / "Show treatments" / "Show forecast" (checkboxes)
- Zone list: scrollable list of all zones with risk badges
- "Assign task" button at bottom (opens Task Composer)

---

**Zone Detail right panel (360 px, slides in):**

```
┌─────────────────────────────────────────┐
│  ✕                    Row 14            │
│                 Risk Score: 87/100 🔴   │
│                 7-day trend: ↑ +12%     │
│                                         │
│  ── Detections (last 30 days) ──        │
│  [scatter chart: risk dots over time]   │
│                                         │
│  ── Species breakdown ──               │
│  Spider Mites   68%  ████████░░        │
│  Whitefly       22%  ██████░░░░        │
│  Aphids         10%  ██░░░░░░░░        │
│                                         │
│  ── Treatment history ──               │
│  Today    Mite release       ✓         │
│  3 days   Fungicide spray    ✓         │
│  7 days   Pruning            ✓         │
│                                         │
│  [ Assign Treatment Task → ]           │
└─────────────────────────────────────────┘
```

- Panel slides in from right, `shadow-panel`
- Close ✕ top-left
- "Assign Treatment Task" → opens Task Composer overlay

---

### 3. Forecast

**Purpose:** Time-to-threshold view. How long until each disease exceeds the economic damage threshold?

**URL:** `/dashboard/forecast`

**Layout:**
```
[  Forecast cards row — one per active disease  ]
────────────────────────────────────────────────
[  Spatial heatmap (floor plan with risk fill)  ]
[  Play/scrub timeline at bottom                ]
```

---

**Forecast Cards (row, scrollable horizontally):**

Each card (280 px wide, `bg-surface`, `radius-md`, `shadow-card`):
```
┌─────────────────────────────────┐
│ 🔴 CRITICAL                     │
│                                  │
│ Botrytis cinerea                │
│ Grey mould                      │
│                                  │
│          4                      │
│       days until                │
│       threshold                 │
│                                  │
│ Row 14, 42, 9  (+3 zones)       │
│                                  │
│ Current severity: HIGH          │
│ Growth rate: 0.15/day           │
│                                  │
│ [ Assign treatment → ]          │
└─────────────────────────────────┘
```

- Days number: `display` size (32 px), `risk-red` for ≤7 days, `risk-amber` for 8–14, `risk-green` for 15+
- Status pill: CRITICAL / WATCH / CLEAR
- Affected zones list: `body-sm`, `text-secondary`
- Card left border: 4 px solid, colored by urgency
- "Assign treatment →" → Task Composer pre-filled with this disease

**Threshold Exceeded state:**
- Days number replaced by "EXCEEDED"
- Card bg tint: `risk-red-light`
- Urgent banner: "Threshold exceeded in Row 14 — treat immediately"

---

**Spatial Heatmap (lower section):**

- Same floor plan map component as Floor Plan page
- Zone fills interpolated by forecast risk, not current detection count
- Scrubber below map: slider from Day 0 → Day 30
  - Dragging shows projected state at that future date (model extrapolation)
  - Play/Pause button animates the progression
- Legend: Current state vs. projected at Day 7 / Day 14 / Day 30

---

### 4. Campaigns

**Purpose:** Track active pesticide/treatment campaigns and their efficacy.

**URL:** `/dashboard/campaigns`

**Layout:**
- Campaign list (left, 55%)
- Efficacy detail panel (right, 45%) — opens on row click

---

**Campaign List:**

Table with rows:

| Campaign | Zones | Status | Progress | Started |
|---|---|---|---|---|
| Whitefly Control | Row 9, 14 | Active | 48% | 3 days ago |
| Fungicide Round 2 | Row 42 | Active | 83% | 7 days ago |
| Biocontrol Phase 1 | All rows | Scheduled | — | Tomorrow |
| Spider Mite Strike | Row 14 | Completed | 100% | 14 days ago |

- Status badge: Active (green) / Scheduled (amber) / Completed (grey)
- Progress bar inline in cell
- Clicking a row → Efficacy panel opens

**"New Campaign" button:** top-right, `accent-amber` bg

---

**Efficacy Detail Panel:**

```
Whitefly Control — Row 9 & 14
Started: 3 days ago

Before / After Risk
─────────────────────────────────
Day 0   ████████████████████  87%
Day 3   ████████████░░░░░░░░  61%
Day 7   ████████░░░░░░░░░░░░  43%
                   ↑ target

Overall efficacy: 48%  (Moderate)
Verdict: Reducing. Continue treatment.

Notes: Applied at 2.5 mL/L. Some
resistance observed in Row 14.
```

- Before/after bars: animated fill on load
- Efficacy % badge: colored by score (< 30% red, 30–60% amber, > 60% green)
- Verdict text: `body`, `text-secondary`

---

### 5. Action History

**Purpose:** Audit log of all treatments applied.

**URL:** `/dashboard/history`

**Layout:**
- Filter bar (date range + zone + worker + treatment type)
- Full-width table

**Filter bar:**
```
[Date range ▾]  [Zone ▾]  [Worker ▾]  [Treatment type ▾]  [Clear filters]
```

**Treatment log table:**

| Date | Zone | Treatment | Product | Worker | Status |
|---|---|---|---|---|---|
| Today 14:23 | Row 14 | Fungicide spray | Product X | Anna K. | Completed ✓ |
| Today 11:00 | Row 9 | Biocontrol | NaturaPred | Boris M. | Completed ✓ |
| Yesterday | Row 42 | Irrigation | — | Anna K. | Follow-up needed ⚠ |

- Zebra rows (`bg-surface` / `bg-surface-2`)
- Status: `Completed` in green, `Follow-up needed` in amber, `Failed` in red
- Row click → expands to show: full notes, photo attachment thumbnail, GPS location (zone name)
- "Export CSV" button top-right

---

### 6. Task Composer (global overlay)

**Purpose:** Leader creates and assigns a treatment task. Accessible from Overview, Floor Plan, Forecast, and Zone Detail.

**Layout:**
- Modal overlay (centered, 560 px wide, `radius-xl`, `shadow-panel`)
- Backdrop: `overlay` (`#000000` 60%)

```
┌─────────────────────────────────────────┐
│  Assign Treatment Task           ✕      │
│  ─────────────────────────────────────  │
│                                          │
│  Zone                                   │
│  [Row 14 — Section A              ▾]   │
│                                          │
│  Pest / Issue                           │
│  [Botrytis cinerea (Grey mould)   ▾]   │
│                                          │
│  Treatment                              │
│  [Fungicide spray                 ▾]   │
│                                          │
│  Assign to                              │
│  [Anna K.                         ▾]   │
│                                          │
│  Priority                               │
│  ( ) Normal   (●) Urgent                │
│                                          │
│  Notes (optional)                       │
│  [                                    ] │
│                                          │
│  [Cancel]          [ Assign Task →  ]  │
└─────────────────────────────────────────┘
```

- All dropdowns: `radius-md`, `border` 1 px, `body`, `text-primary`
- Priority: segmented radio toggle
- Notes: textarea, 3 rows
- "Assign Task →" button: `accent-amber` bg, disabled until zone + pest + worker are filled
- Success state: modal closes, toast appears bottom-right: "Task assigned to Anna K."

---

### 7. Settings

**Purpose:** Farm configuration — workers, greenhouses, tag management.

**URL:** `/dashboard/settings`

**Sections:**
1. **Farm** — name, address, greenhouse count
2. **Workers** — invite by email, set role, remove
3. **Greenhouses** — list, add new, view zones per greenhouse
4. **Notifications** — thresholds that trigger alerts (e.g. "alert me when any zone hits risk 80+")
5. **Account** — leader profile, sign-out

---

## Shared Components

| Component | Used on |
|---|---|
| `StatCard` | Overview |
| `FloorPlanMap` | Overview (mini), Floor Plan, Forecast |
| `ZoneDetailPanel` | Floor Plan, triggered from map click |
| `DetectionFeedItem` | Overview live feed |
| `RiskRankingTable` | Overview |
| `ForecastCard` | Forecast |
| `TimelineScrubber` | Forecast heatmap |
| `CampaignRow` | Campaigns |
| `EfficacyPanel` | Campaigns |
| `TreatmentLogRow` | Action History |
| `TaskComposer` | Global overlay — triggered from 4 pages |
| `FilterBar` | Action History, Campaigns |
| `RiskPill` | Throughout |
| `NotificationDrawer` | Top bar bell |
| `SuccessToast` | Post-task-assign |
| `EmptyState` | All list pages |

---

## Interaction & Animation Notes

| Interaction | Behavior |
|---|---|
| Zone click on map | Right panel slides in from right, 300ms ease-out |
| Task Composer open | Modal fades in + scales from 95% to 100%, 200ms |
| Live feed new item | Slides in from top, pushes others down, 250ms |
| Forecast scrubber drag | Zone colors interpolate in real-time, no delay |
| Stat card load | Numbers count up from 0, 600ms, ease-out |
| Campaign efficacy panel | Bars fill left-to-right, 800ms, staggered |
| Sidebar nav transition | Instant (no animation — left stripe appears/disappears) |
| Toast | Slides in from bottom-right, auto-dismisses 3s, fade 300ms |

---

## Responsive Breakpoints

| Breakpoint | Layout change |
|---|---|
| 1280 px+ | Full layout as described |
| 1024–1279 px | Sidebar collapses to icon-only (48 px), tooltips on hover |
| < 1024 px | Not supported for MVP (show "Use a larger screen" message) |

---

## States to Design for Every Key Page

For each page, provide:
1. **Loaded / default** (with representative data)
2. **Loading / skeleton** (before data arrives)
3. **Empty state** (no detections yet, no zones uploaded)
4. **Error state** (API failure — show last cached data with "Could not refresh" banner)
5. **Zero-state onboarding** (brand new farm — prompt: upload floor plan → invite workers → start scouting)

---

## Zero-State Onboarding Flow (new farm)

First-time leader sees a 3-step wizard instead of the empty dashboard:

```
Step 1 of 3                    Step 2 of 3                    Step 3 of 3
─────────────────────          ─────────────────────          ─────────────────────
Upload your                    Invite your                    You're ready.
floor plan                     workers
                                                              Open dashboard →
Drop your greenhouse           Enter email addresses
top-view photo                 Workers get an app
                               download link
[Upload →]                     [Send invites →]
```

- Full-screen wizard, `bg-page`
- Progress bar at top: 3 steps
- Each step has an illustration (to be provided by designer)
- Can be skipped: "Set up later →" ghost link on each step
