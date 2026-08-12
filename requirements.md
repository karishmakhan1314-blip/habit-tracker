# Habit Tracker — Phase 1: Requirements & Roles

> Status: Decided for v1 | Auth decision: **LOCAL-ONLY, NO AUTH** (see §4)

---

## 1. Project Type & Recommended Complexity

- **Project type:** Single-user habit tracking web app (full-stack, Next.js + local persistence).
- **Recommended complexity:** Moderate — CRUD + streak/statistics aggregation; **no accounts, no server sync in v1.**

---

## 2. Objectives

1. **O1 — Track habits:** A single user can define habits with name, category, frequency, and optional reminder.
2. **O2 — Log completions:** Record one completion per habit per day, including backfill of past dates and undo of mistakes.
3. **O3 — Feedback loops:** Automatically compute current and longest streaks and show completion statistics.
4. **O4 — Insight:** Provide a statistics view (completion rate, calendar heatmap, history) that includes archived habits.
5. **O5 — Durability:** All data persists locally across reloads; user can export/backup their data.
6. **O6 — No lock-in to v1 decision:** Keep the data model shaped so a future auth/multi-device sync tier can be added without redesigning streaks.

---

## 3. Problem Statement

People want to build and keep habits, but staying consistent is hard without structured tracking. Existing tools are either scattered (notes, spreadsheets) or require accounts/cloud storage to use even for personal data. The Habit Tracker removes the friction: a local-first, single-user app where you define a habit, tick it off each day, and get an automatic streak + stats feedback loop — no signup, no server, works offline.

---

## 4. Auth Decision (gates Phase 3 & Phase 4 scope)

| Option | Chosen? | Consequence |
|---|---|---|
| **v1 ships WITHOUT auth (local-only)** | ✅ **CHOSEN** | No users/auth tables, no RLS, no session handling, no protected routes. Persistence = browser-local (IndexedDB). Phase 3 has no `users` entity; Phase 4 Security becomes "client-side data isolation + backup", not server auth. |
| v1 ships WITH auth (multi-device sync) | ❌ | Would add users/accounts, RLS, sessions → larger Phase 3/4 scope. **Deferred to a later tier.** |

**Consequences locked in by this decision:**
- Login/Register pages are **removed from the v1 sitemap** (Phase 2 sitemap shrinks accordingly).
- All data is scoped to a single implicit user (local device).
- Multi-device sync is listed under Future Enhancements, not v1 requirements.

---

## 5. Roles

| Role | Description | Notes |
|---|---|---|
| **User** | The sole actor of the app. Owns every habit, completion, streak, and setting on the local device. | Single-role system. There is no admin, no guest tier, no shared/collaborative access in v1. |

Because v1 is local-only, there is exactly **one role**, and role-based access control (RLS/permission matrices) does not apply.

---

## 6. Functional Requirements

### 6.1 Onboarding / Landing
- **FR-1** Landing page presents value proposition, a "Get started" CTA, and links to dashboard/statistics.
- **FR-2** First-run experience: on first visit, guide the user to create their first habit.

### 6.2 Habit Management (My Habits / Add / Edit)
- **FR-3** Create a habit: `name`, `category` (from a predefined set), `frequency` (daily, weekly, or custom), optional `reminder time`, optional start date.
- **FR-4** List habits, with filters: active / archived, by category.
- **FR-5** Edit a habit's name, category, frequency, reminder, and start date.
- **FR-6** Archive a habit (**soft-delete via status flag**) instead of hard delete — archived habits remain in historical statistics.
- **FR-7** Un-archive (reactivate) an archived habit.

### 6.3 Dashboard
- **FR-8** Dashboard shows active habits with: today's completion state (done/pending), current streak, and a quick "mark done" action.
- **FR-9** Dashboard reflects streak/stat values recomputed from stored completions (never stored stale numbers).

### 6.4 Completions
- **FR-10** Mark a habit complete for **today** — creates a completion record.
- **FR-11** Undo today's completion.
- **FR-12** Backfill/record completion for **any past date**.
- **FR-13** Enforce: at most **one completion per habit per calendar date** (unique constraint, see BR-1).
- **FR-14** Reject completion for future dates (BR-5).

### 6.5 Streaks & Statistics
- **FR-15** Compute **current streak** and **longest streak** per habit from completion history.
- **FR-16** Statistics page: completion rate over selected period, calendar heatmap, per-habit history table.
- **FR-17** Statistics **include archived habits** (archive ≠ delete).

### 6.6 Reminders
- **FR-18** Optional per-habit reminder time; surfaces as an in-app/local notification when app has permission.

### 6.7 Profile / Settings
- **FR-19** Settings: theme, week-start day, default reminder behavior.
- **FR-20** **Export / backup** all local data to a file (JSON), and import it back — the v1 data-safety story.

---

## 7. Non-Functional Requirements

| ID | Requirement |
|---|---|
| **NFR-1** | **Local-first:** app is fully functional offline; no network dependency for core flows. |
| **NFR-2** | **Correctness:** streak logic is a **pure, independently testable module** (highest business-rule density) with unit tests (Phase 7). |
| **NFR-3** | **Consistency:** the one-completion-per-date rule is enforced at the storage layer (unique constraint), not just in the UI. |
| **NFR-4** | **Performance:** dashboard and statistics stay responsive with ~5 years of daily completion rows. |
| **NFR-5** | **Durability:** writes persist across reloads; data not lost on normal session end. |
| **NFR-6** | **Security:** no credentials, no secrets, nothing transmitted; all data stays on device. |
| **NFR-7** | **Responsive:** desktop / tablet / mobile layouts (validated against Phase 5 breakpoints). |
| **NFR-8** | **Accessibility:** keyboard navigable, WCAG AA contrast, streak indicators not color-only. |
| **NFR-9** | **Maintainability:** business rules expressed as DB constraints; streak calc isolated; server-side (or client-storage) validation on all mutating operations. |

---

## 8. Business Rules (source of truth for Phase 3 DB constraints)

| ID | Rule | Enforcement |
|---|---|---|
| **BR-1** | One completion per habit per calendar date. | **UNIQUE(habit_id, completion_date)** — not merely UI validation. |
| **BR-2** | Habits are **archived, never deleted** (status flag). Archived rows stay in history/stats. | `status` column + no hard delete path. |
| **BR-3** | Deleting a habit cascades **only to its own child rows** (completions, streaks, reminders) — no cross-entity data loss. | Explicit `ON DELETE` behavior per FK, scoped to owning habit's children. |
| **BR-4** | A missed scheduled day **breaks** the streak; streak restarts at 1. | Streak module logic. |
| **BR-5** | Completion dates in the future are rejected. | Validation on write. |

---

## 9. Out of Scope for v1 (Future Enhancements)

- Multi-device sync / accounts (auth tier).
- Custom recurrence schedules beyond daily/weekly.
- Push notifications for reminders.
- Social/shared habits, gamification beyond streaks.
