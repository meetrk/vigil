# Contributing to Vigil

This document is the operating manual for everyone working on Vigil — humans and AI agents alike. Read it before touching a single file.

---

## Who is working on this

| Person | Role | Owns |
|---|---|---|
| **Meet** | Product owner, designer, decision-maker | Approves all PRs, makes all HITL decisions, provides design files |
| **Meet's Claude** | Primary implementation agent | Runs on Meet's machine via Claude Code |
| **Contributor** | Implementation engineer | Assigned issues from the backlog; works with her own Claude Code instance |
| **Contributor's Claude** | Secondary implementation agent | Runs on Contributor's machine via Claude Code |

**The rule of thumb:** Meet decides *what* and *how it should look*. Claude instances decide *how to implement it*. Contributor executes assigned issues.

---

## The single source of truth

Before writing a single line of code, read these three files in order:

1. **`PRD.md`** — what Vigil is, who it's for, all 5 core flows, API contract, data model, design language, success criteria, and agent conventions
2. **`ARCHITECTURE.md`** — system diagram, component boundaries, what talks to what
3. **`DATA_MODEL.md`** — Drizzle schema for all 9 entities; consult before any DB query

If you find a conflict between an issue description and the PRD, **the PRD wins**. Flag it in the PR.

---

## What we are building

Vigil is a two-product pest-detection platform for German greenhouse farms:

- **iOS worker app** (SwiftUI + Core ML) — workers scout rows, photograph pests, AI suggests species, worker confirms, everything logged with a QR-tag location
- **Leader dashboard** (Next.js App Router + Neon, no auth for demo — Clerk planned post-demo) — live floor plan with detections pinned to zones, spatial heatmap, time-to-threshold forecast, task assignment

The full context is in `PRD.md`. This file is about *how we work together*, not *what we build*.

---

## Branch & PR rules (enforced)

`main` is protected. **No direct pushes to `main` — ever.** Every change goes through a PR.

```
main  ← protected, requires 1 approving review (Meet)
  └── feature/issue-6-qr-scan        (Contributor's Claude)
  └── feature/issue-7-voice-note     (Meet's Claude)
  └── feature/issue-11-forecast-ui   (Contributor's Claude)
```

### Branch naming

```
feature/issue-<N>-<short-slug>
```

Examples:
- `feature/issue-6-qr-scan`
- `feature/issue-14-floor-plan-upload`
- `feature/issue-21-avfoundation-capture`

### PR title

Must match the issue title exactly, prefixed with the phase:

```
[Phase 4] Worker prototype: QR / numbered-tag scan screen
```

### PR body (minimum)

```markdown
## What changed
<1–3 bullets>

## Acceptance criteria
- [x] Criterion 1 (copy from issue, tick each one)
- [x] Criterion 2

Closes #<N>
```

### PR review

- Meet is the sole reviewer and merger for MVP
- Do not merge your own PR
- Do not request review from another Claude instance — they cannot review code
- If a PR has been open 48 hours without review, ping Meet in the PR comment

---

## Issue assignment rules

Every issue in the backlog is labelled `type:afk` or `type:hitl` and `phase:N`.

- **`type:hitl`** — human decision required. Meet handles these. Do not pick them up as an AI agent.
- **`type:afk`** — can be fully implemented by an AI agent without human interaction. These are the ones Contributor's Claude and Meet's Claude work on.

Check the **Assignee** field before starting any issue. If an issue has no assignee and is unblocked, comment "Taking this" and self-assign before starting work. This prevents two agents working on the same issue simultaneously.

### How to tell if an issue is unblocked

Read the "Blocked by" section in the issue body. If all blocking issues are **closed**, the issue is unblocked.

---

## Phase gates — do not skip

Work proceeds in phases. A phase is locked until its HITL checkpoint issue is closed by Meet.

| Phase | Checkpoint issue | Unlocks |
|---|---|---|
| 1 | #1 — Scaffold review | Phase 2 |
| 2 | #2 — PRD review | Phase 3 |
| 3 | #3 — Architecture review | Phase 4 |
| 4 | #12 — Prototype walkthrough | Phase 5 |
| 5 | #19 — Vercel deploy walkthrough | Phase 6 |
| 6 | #26 — TestFlight walkthrough | MVP done |

**Do not open a PR for Phase N+1 work while Phase N's checkpoint is still open.** If you're unsure, check GitHub: if the checkpoint issue is closed, the phase is unlocked.

---

## How AI agents should work (Claude Code)

Whether you are Meet's Claude or Contributor's Claude, follow this workflow for every issue:

```
1. Read PRD.md (especially Section 12 — Agent Conventions)
2. Read ARCHITECTURE.md and DATA_MODEL.md
3. Read the full issue body including acceptance criteria
4. Check "Blocked by" — confirm all blockers are closed
5. Self-assign the issue on GitHub
6. Create a worktree or branch:
     git checkout -b feature/issue-<N>-<slug>
7. Implement — match the design language from PRD Section 8
8. Tick off acceptance criteria as you complete each one
9. git pull --rebase origin main   ← always before pushing
10. Push branch, open PR using the template above
11. Do not close the issue yourself — it closes when the PR merges
```

**Never:**
- Push directly to `main`
- Merge your own PR
- Skip reading the PRD before implementing
- Add features not in the issue's acceptance criteria
- Leave TODO comments or dead code in a PR

---

## Shared state in the prototype (Phase 4 only)

The HTML prototype in `prototype/` uses `localStorage` as a fake backend. The keys are:

| Key | Written by | Read by |
|---|---|---|
| `vigil_flags` | Worker app (detections logged) | Dashboard (live feed) |
| `vigil_tasks` | Dashboard (tasks assigned) | Worker app (Tasks tab) |
| `vigil_zones` | Dashboard (floor plan upload) | Worker app (zone resolution) |
| `vigil_treatment_logs` | Worker app (treatment completion) | Dashboard (Action History) |

These keys are the contract between the worker and dashboard prototypes. Do not rename them. Do not add new keys without updating this list.

---

## Credentials & secrets

Meet holds all credentials (Vercel, Neon, AI Gateway; Clerk post-demo). They are never committed to the repo.

- **Contributor:** if you need an API key or env variable to complete an issue, comment on the issue and Meet will provide it via a secure channel. Never hardcode keys.
- All secrets go in `.env.local` (gitignored). See `.env.example` for the required keys.
- If you accidentally commit a secret, immediately notify Meet and rotate the key.

---

## Design files

Meet provides design assets (screenshots, Figma exports) by attaching them to the relevant GitHub issue. When an issue includes a design asset:

- Implement it as closely as possible — pixel-perfect is the goal
- If something in the design contradicts the PRD, flag it in the PR; do not silently choose one over the other
- Design files are the source of truth for visual decisions; PRD is the source of truth for functional decisions

---

## Dividing the work

Current assignment intent (subject to Meet's final call per issue):

| Phase | Issues | Assigned to |
|---|---|---|
| 4 — Prototype | #5 fork + launcher | Meet's Claude |
| 4 — Prototype | #6 QR scan, #7 voice note, #8 My Tasks | **Contributor's Claude** |
| 4 — Prototype | #9 floor-plan AI, #10 task composer, #11 forecast | Meet's Claude |
| 4 — Prototype | #12 walkthrough | Meet (HITL) |
| 5 — Web | #13 scaffold, #14 floor-plan, #15 detections | Meet's Claude |
| 5 — Web | #16 tasks API, #17 forecast cron, #18 dashboard UI | **Contributor's Claude** |
| 5 — Web | #19 deploy checkpoint | Meet (HITL) |
| 6 — iOS | #20 scaffold, #21 camera/audio | Meet's Claude |
| 6 — iOS | #23 QR scan, #24 detection submit, #25 tasks tab | **Contributor's Claude** |
| 6 — iOS | #22 Core ML (HITL), #26 TestFlight checkpoint | Meet (HITL) |

This is guidance, not a lock. Meet may reassign at any time by updating the Assignee field on the issue.

---

## Communication norms

- **Primary channel:** GitHub issue comments and PR review threads
- **For design questions:** comment on the issue with a screenshot or description; tag Meet
- **For blocked issues:** comment "Blocked: <reason>" on the issue; do not start guessing
- **For scope questions:** if something isn't in the PRD or the issue, do not add it — comment and ask
- No Slack, WhatsApp, or email for project decisions. Everything goes on GitHub so it's searchable and auditable.

---

## Quick-start checklist for Contributor

- [ ] Accept the GitHub collaborator invite at `github.com/meetrk/vigil`
- [ ] Clone the repo: `git clone https://github.com/meetrk/vigil.git`
- [ ] Install Claude Code CLI: `npm install -g @anthropic-ai/claude-code`
- [ ] Open the repo in Claude Code: `cd vigil && claude`
- [ ] Read `PRD.md`, `ARCHITECTURE.md`, `DATA_MODEL.md` in full
- [ ] Check which issues are assigned to you (filter by Assignee on GitHub Issues)
- [ ] Confirm all blockers for your first issue are closed
- [ ] Start with the lowest-numbered unblocked issue assigned to you
