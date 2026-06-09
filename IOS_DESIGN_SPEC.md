# Vigil iOS App — Design Specification

**Product:** Vigil Worker App
**Platform:** iOS 17+ (iPhone only, portrait)
**Stack:** SwiftUI + Core ML
**Audience:** Greenhouse field workers — often outdoors, gloved hands, moving

---

## Design Principles

1. **One hand, always** — every tap target ≥ 44×44 pt. Primary actions bottom-reachable.
2. **Glanceable** — worker is walking. Information must read in under 2 seconds.
3. **Dark, high-contrast** — greenhouse lighting varies. Dark theme reduces glare.
4. **Minimal input** — worker should never need to type more than a number.
5. **Forgiving** — every destructive action has a confirmation. Every submission has a success state.

---

## Design Tokens

### Colors

| Token | Hex | Usage |
|---|---|---|
| `bg-primary` | `#080D09` | App background, all screens |
| `bg-surface` | `#111A13` | Cards, bottom sheets, modals |
| `bg-elevated` | `#1A2B1C` | Input fields, selected states |
| `accent-green` | `#4ADE80` | Primary CTAs, success states, active indicators |
| `accent-green-dim` | `#166534` | Pressed state of green elements |
| `risk-red` | `#FF5C5C` | High risk, urgent, errors |
| `risk-amber` | `#FFB23E` | Medium risk, warnings |
| `risk-green` | `#4ADE80` | Low risk, clear status |
| `text-primary` | `#F0F9F2` | Body text, headings |
| `text-secondary` | `#7DAF84` | Labels, captions, metadata |
| `text-dim` | `#3D5C42` | Placeholder text, disabled states |
| `border` | `#1E3322` | Dividers, card borders |
| `overlay` | `#000000CC` | Modal backdrop (80% opacity) |

### Typography (SF Pro — system default)

| Style | Size | Weight | Usage |
|---|---|---|---|
| `heading-lg` | 24 pt | Bold | Screen titles |
| `heading-md` | 18 pt | Semibold | Section headers, card titles |
| `heading-sm` | 15 pt | Semibold | Row labels, list item titles |
| `body` | 15 pt | Regular | Body copy, descriptions |
| `body-sm` | 13 pt | Regular | Metadata, timestamps |
| `caption` | 11 pt | Medium | Pills, badges, tags |
| `mono` | 13 pt | Regular | Tag codes, confidence numbers |
| `latin` | 15 pt | Regular Italic | Scientific pest names |

### Spacing (8-pt grid)

`4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 pt`

### Radius

| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 8 pt | Badges, pills, small chips |
| `radius-md` | 12 pt | Cards, input fields |
| `radius-lg` | 20 pt | Bottom sheets, large modals |
| `radius-full` | 9999 pt | Circular buttons, avatars |

### Shadows

| Token | Value | Usage |
|---|---|---|
| `shadow-card` | 0 2 8 `#00000066` | Surface cards |
| `shadow-sheet` | 0 -4 24 `#000000AA` | Bottom sheets |

---

## Navigation Structure

```
App
└── (Auth gate deferred — Clerk sign-in planned post-demo. For now, app opens directly to TabView.)
    TabView (bottom, 2 tabs)
        ├── Scout tab  [leaf icon]
        │   ├── Assignment List  (root)
        │   ├── QR Scan Screen
        │   ├── Live Walk Screen
        │   └── Pest Sheet (bottom sheet over Live Walk)
        │       ├── Top-3 AI Suggestions
        │       ├── Confirm Species
        │       ├── Voice Note Recorder
        │       └── Success Toast
        └── Tasks tab  [checkmark icon]
            ├── Task List  (root)
            └── Task Detail
                └── Treatment Logger
                    └── Camera Capture
```

---

## Screens

---

### 1. Sign-In Screen — DEFERRED FOR DEMO

> **Status:** Not built. Auth is deferred for the demo deploy; app opens directly to the Assignment List.
>
> The spec below describes the post-demo Clerk integration.

**Purpose:** Authenticate worker with Clerk on first launch.

**Layout:**
- Full dark background (`bg-primary`)
- Vigil logotype centered, top third
- Tagline: "Scout. Track. Treat." (`text-secondary`, `body`)
- Clerk-hosted sign-in component below (email/password or SSO)
- No skip option — auth is required

**Elements:**
- Logo mark: stylised leaf/eye hybrid (to be provided by designer)
- App name: "Vigil" in `heading-lg`, `text-primary`
- Tagline: `body`, `text-secondary`
- Sign-in card: `bg-surface`, `radius-lg`, 24 pt padding

---

### 2. Assignment List (Scout tab root)

**Purpose:** Worker sees today's rows to scout, sorted by risk.

**Layout:**
- `NavigationStack` with large title "Today's Scouting"
- Subtitle: date + farm name, `body-sm`, `text-secondary`
- List of `AssignmentCard` rows
- Pull-to-refresh

**AssignmentCard component:**
```
┌─────────────────────────────────────────┐
│  [Risk pill]          Row 14            │
│  HIGH                 Tomato — Section A│
│                                         │
│  ●  3 detections this week              │
│  ◷  ~180m walk                          │
│                                         │
│                              [ Start → ]│
└─────────────────────────────────────────┘
```

- Background: `bg-surface`
- Risk pill: `caption`, colored by risk (`risk-red` bg / `risk-amber` / `risk-green`)
- Row name: `heading-sm`, `text-primary`
- Crop + section: `body-sm`, `text-secondary`
- Stats line: `body-sm`, `text-secondary`, with icon
- Start button: `accent-green`, `radius-sm`, right-aligned

**States:**
- Normal
- Completed (green checkmark, reduced opacity, not tappable)
- High-risk rows float to top

**Empty state:** "No rows assigned today" with leaf illustration

---

### 3. QR Scan Screen

**Purpose:** Worker scans the physical QR/numbered tag at the row entrance to set their location.

**Layout:**
- Full-screen dark background
- Camera viewfinder centered (square crop, `radius-md` corners)
- Animated scan line sweeps top → bottom, `accent-green`, 2 pt thick
- Corner bracket overlays on viewfinder (4 L-shaped corners, `accent-green`)
- Row info header: "Scanning for Row 14" (`heading-md`, top)
- Manual fallback: "Or enter row number" link below viewfinder

**Elements:**

*Viewfinder area (center):*
- 280×280 pt square
- Scan animation: horizontal line, 1.5s loop, `accent-green` with glow
- Corner brackets: 24 pt long, 3 pt thick, `accent-green`
- Background outside viewfinder: `#000000` at 70% opacity

*Bottom panel:*
- `bg-surface`, `radius-lg` top corners
- "Point at the QR code on the row pole" — `body`, `text-secondary`, centered
- "Enter manually" button: ghost style, `accent-green` text, full width

*Manual entry sheet (slides up on "Enter manually"):*
- Number pad + large input field, `mono` font
- "Confirm Row" primary button, `accent-green` bg

**Success state:**
- Haptic success feedback
- Brief green flash on viewfinder
- Auto-transitions to Live Walk after 0.6s

---

### 4. Live Walk Screen

**Purpose:** Worker's active scouting view while walking the row.

**Layout:**
- Full screen, landscape-usable
- Top bar: zone label + progress
- Center: camera preview (full bleed) or blank dark background if no active capture
- Bottom control bar (thumb-reachable)

**Top bar:**
```
← Back    Row 14 · Tomato · Section A    [⚑ Flag]
          ████████░░░░░░░░  47%
```
- Back arrow: exits to Assignment List (confirmation alert)
- Zone label: `heading-sm`, `text-primary`
- Progress bar: `accent-green` fill, `bg-elevated` track, shows % of row walked (based on time estimate or manual increment)
- Flag button: top-right, opens Pest Sheet directly without camera

**Bottom control bar:**
```
[Gallery]    [○ Camera]    [♪ Voice]
```
- Camera button: 72 pt circle, `accent-green` bg, white camera icon — primary CTA
- Gallery: 44×44 pt, opens photo library picker
- Voice: 44×44 pt, starts quick voice note without a detection (observation only)
- Bar background: `bg-surface`, `radius-lg` top corners, shadow

**Stats strip** (above control bar):
```
📍 Row 14   📏 46m walked   🌱 83 plants checked
```
- `body-sm`, `text-secondary`, 3 columns, centered

---

### 5. Camera Capture (within Live Walk)

**Purpose:** Full-screen camera for photographing a pest/disease.

**Layout:**
- Full-screen `AVCaptureSession` preview
- Top: "Frame the affected area" hint, fades after 3s
- Shutter button: 80 pt circle, white, bottom center
- Cancel: top-left "✕"
- Flash toggle: top-right

**After capture:**
- Photo freezes, slides slightly up
- "Use Photo" green button and "Retake" ghost button appear below
- Confirming "Use Photo" triggers Core ML → Pest Sheet slides up

---

### 6. Pest Sheet (bottom sheet)

**Purpose:** AI suggests top-3 pests, worker confirms, optionally records voice note, logs.

**Layout:**
- Bottom sheet, slides up over Live Walk
- Drag handle at top
- Not dismissable by swipe — worker must act (log or cancel)
- Two sections: AI suggestions → voice note (after confirmation)

**Section A — AI Suggestions:**
```
┌─────────────────────────────────────────┐
│  ▬▬▬  (drag handle)                     │
│                                          │
│  AI detected                             │
│  ────────────────────────────────────── │
│                                          │
│  ┌──────────────────────────────────┐   │
│  │ ● Botrytis cinerea        94%   │   │  ← selected (accent border)
│  │   Grey mould              ████░ │   │
│  │   High risk · Treat immediately  │   │
│  └──────────────────────────────────┘   │
│  ┌──────────────────────────────────┐   │
│  │   Sclerotinia sclerotiorum  61%  │   │
│  │   White mould             ██░░░ │   │
│  └──────────────────────────────────┘   │
│  ┌──────────────────────────────────┐   │
│  │   Pythium spp.              38%  │   │
│  │   Root rot                 █░░░░ │   │
│  └──────────────────────────────────┘   │
│                                          │
│  [ None of these — enter manually ]     │
│                                          │
│  Severity:  ○ Low   ● Medium   ○ High   │
│                                          │
│  [ Confirm & Continue → ]               │
└─────────────────────────────────────────┘
```

**Suggestion card:**
- `bg-surface`, `radius-md`, 12 pt padding
- Selected state: 2 pt `accent-green` border, `bg-elevated` bg
- Species name: `heading-sm`, `text-primary`
- Latin name: `body`, `text-secondary`, italic
- Confidence: `mono` percentage, right-aligned; bar uses `accent-green` fill
- Risk pill: `caption`, colored by risk level

**Severity selector:** segmented control, 3 options, `accent-green` active fill

**"Confirm & Continue" button:**
- Full width, `accent-green` bg, `#080D09` text, `radius-md`
- Disabled until a suggestion is selected

**Section B — Voice Note (after confirmation):**
```
┌─────────────────────────────────────────┐
│  Add a voice note  (optional)            │
│  ──────────────────────────────────     │
│                                          │
│         [🎙  Hold to record]             │
│                                          │
│  — or —                                  │
│                                          │
│  [  Skip — Log & Continue  →  ]         │
└─────────────────────────────────────────┘
```

**Recording state:**
- Mic button expands to 80 pt, pulses red ring
- Timer: `00:12` counting up, `mono`, `risk-red`
- Release to stop

**Recorded state:**
- Waveform placeholder (static green bars)
- Playback button (triangle) + duration + "Re-record" ghost link
- "Log & Continue →" primary button activates

---

### 7. Success Toast

**Purpose:** Confirm detection was logged, return worker to Live Walk.

**Layout:**
- Full-screen green flash (100ms), then fades
- Toast card slides in from bottom: `bg-surface`, `radius-md`
  ```
  ✓  Detection logged
     Botrytis · Row 14 · 46m
  ```
- Auto-dismisses after 2.5s
- Haptic: success notification

---

### 8. Task List (Tasks tab root)

**Purpose:** Worker sees all treatment tasks assigned by the leader.

**Layout:**
- `NavigationStack`, large title "My Tasks"
- Filter chips: All · Pending · In Progress · Done (horizontal scroll)
- List of `TaskCard` rows
- Pull-to-refresh

**TaskCard component:**
```
┌─────────────────────────────────────────┐
│  [URGENT]           Row 14              │
│                     Botrytis            │
│                                         │
│  💊  Fungicide spray — Product X        │
│  👤  Assigned by: Farm Leader           │
│  🕐  Assigned 2h ago                   │
│                                         │
│                           [ View →  ]  │
└─────────────────────────────────────────┘
```

- Priority badge: `URGENT` in `risk-red` bg / `NORMAL` in `bg-elevated`
- Task details: `body-sm`, `text-secondary`
- Status indicator: left-edge colored stripe (red = pending, amber = in progress, green = done)

**Empty state:** "No tasks assigned" with checkmark illustration

---

### 9. Task Detail Screen

**Purpose:** Full task info with action buttons.

**Layout:**
- `NavigationStack` push from Task List
- Title: "Row 14 Treatment"
- Sections stacked vertically:

**Zone section:**
```
📍 Row 14 · Section A
   Tomato · 180m row
   Tag: VIGIL-ROW-14
```

**Pest section:**
```
🦠 Botrytis cinerea (Grey mould)
   HIGH risk — 3 detections this week
```

**Treatment section:**
```
💊 Fungicide spray
   Product X — 2.5 mL/L concentration
   Cover full row, focus on canopy
```

**Assigned by / date:**
```
👤 Farm Leader  ·  Today 09:14
```

**Action buttons (bottom, sticky):**
- "Start Task" — `accent-green` bg, full width (sets status `in_progress`)
- OR if in_progress: "Log Treatment →" — primary, full width

---

### 10. Treatment Logger

**Purpose:** Worker confirms treatment was applied and optionally attaches a photo.

**Layout:**
- Sheet over Task Detail
- Header: "Log Treatment — Row 14"
- Photo section: large dashed border rectangle, "Add photo (optional)" label, tap to open camera
- If photo taken: thumbnail + "Retake" link
- Timestamp: auto-filled, shown greyed out (`body-sm`, `text-dim`)
- "Submit" primary button, `accent-green`

**Success state:**
- Sheet dismisses
- Task card in Task List updates to "Done" badge immediately
- Toast: "Treatment logged for Row 14"

---

## Component Library Summary

| Component | Used on |
|---|---|
| `RiskPill` | Assignment List, Pest Sheet, Task Card |
| `AssignmentCard` | Assignment List |
| `SuggestionCard` | Pest Sheet |
| `ConfidenceBar` | Pest Sheet suggestion cards |
| `SeveritySelector` | Pest Sheet |
| `VoiceNoteRecorder` | Pest Sheet |
| `WaveformView` | Pest Sheet (recorded state) |
| `QRScanViewfinder` | QR Scan Screen |
| `ProgressBar` | Live Walk |
| `BottomControlBar` | Live Walk |
| `TaskCard` | Task List |
| `FilterChips` | Task List |
| `SuccessToast` | Post-detection, post-treatment |
| `EmptyState` | Assignment List, Task List |

---

## Interaction & Animation Notes

| Interaction | Animation |
|---|---|
| Bottom sheet appears | Spring, damping 0.85, from bottom |
| Pest Sheet section B appears | Crossfade + slide up 20 pt, 0.3s |
| QR scan line | Linear loop, 1.5s, `accent-green` with 8 pt blur glow |
| Recording pulse | Scale 1.0→1.15→1.0, repeat, 0.8s, `risk-red` ring |
| Success flash | `accent-green` at 60% opacity, 100ms, then fade 400ms |
| Toast slide-in | From bottom 40 pt, spring, dismiss after 2.5s |
| Tab switch | Standard SwiftUI TabView (no custom transition) |
| Risk pill color change | Immediate, no animation |

---

## Accessibility

- All tap targets ≥ 44×44 pt
- Dynamic Type supported: body and headings scale
- VoiceOver labels on all icon-only buttons
- Haptic feedback: `.success` on log, `.warning` on high-risk detection, `.error` on network failure
- Red never used as the sole error indicator — always paired with an icon or text

---

## States to Design for Every Key Screen

For each screen, provide designs for:
1. **Default / loaded**
2. **Loading / skeleton**
3. **Empty state**
4. **Error state** (network failure)
5. **Success state** (where applicable)
