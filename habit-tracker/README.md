# Habit Tracker

A **local-first, single-user** habit tracking web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. No accounts, no cloud, no server-side database — all data lives in your browser.

---

## Table of Contents

1. [What It Is](#what-it-is)
2. [Why Local-First (No Auth)](#why-local-first-no-auth)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Pages & Navigation](#pages--navigation)
6. [How It Works](#how-it-works)
   - [Data Model](#data-model)
   - [Business Rules](#business-rules)
   - [The Streak Engine](#the-streak-engine)
   - [Statistics](#statistics)
   - [Persistence](#persistence)
7. [Getting Started](#getting-started)
8. [Scripts](#scripts)
9. [Testing](#testing)
10. [Security & Privacy](#security--privacy)
11. [Future Enhancements](#future-enhancements)

---

## What It Is

Habit Tracker helps you build and keep habits by giving you a simple daily loop:

1. **Define** a habit (name, category, frequency, optional reminder).
2. **Mark it done** each day (or on your chosen weekdays).
3. **Watch your streaks grow** and see statistics update automatically.

It is deliberately **private and offline**: there is no sign-up, no password, and no data ever leaves your device.

---

## Why Local-First (No Auth)

This was an explicit Phase 1 decision:

| Option | Chosen? | Consequence |
|---|---|---|
| **Local-only, no auth** | ✅ | No accounts, no server DB, no RLS. Persistence via browser `localStorage`. Login/Register pages are absent from the app. |
| Auth + multi-device sync | ❌ | Deferred to a future tier. Would add accounts, cloud storage, and sync conflict handling. |

Because there is exactly **one role (User)** and no shared data, a permission matrix is unnecessary — you own everything on your device.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | **Next.js 16.3** (App Router, Turbopack) | Server rendering + modern React. |
| UI | **React 19.2** | Component model. |
| Language | **TypeScript 5** (strict) | Type safety across the whole codebase. |
| Styling | **Tailwind CSS v4** | Utility-first, responsive. |
| Testing | **Vitest 3** | Fast unit tests for the streak engine. |
| Linting | **ESLint 9** (eslint-config-next) | Catch errors and enforce conventions. |
| Persistence | **Browser `localStorage`** | Local-first data storage. |

> Next.js 16 notes: `next lint` is removed (we run ESLint directly), Turbopack is the default bundler, and request-time APIs (`cookies`, `params`) are async.

---

## Project Structure

```
habit-tracker/
├─ app/                          # Next.js App Router pages
│  ├─ page.tsx                   # Landing page (/)
│  ├─ layout.tsx                 # Root layout + StoreProvider
│  ├─ globals.css                # Tailwind import + base styles
│  ├─ dashboard/page.tsx         # Dashboard — today's habits
│  ├─ habits/page.tsx            # My Habits — list + filters
│  ├─ habits/new/page.tsx        # Add Habit
│  ├─ habits/[id]/page.tsx       # Habit Details + history
│  ├─ habits/[id]/edit/page.tsx  # Edit Habit
│  ├─ stats/page.tsx             # Statistics
│  └─ settings/page.tsx          # Profile / Settings / Backup
├─ components/                   # Reusable UI
│  ├─ Shell.tsx                  # Shared layout + nav
│  ├─ HabitCard.tsx              # Dashboard/list card
│  ├─ HabitForm.tsx              # Add/Edit form
│  ├─ StreakBadge.tsx            # "🔥 N days" pill
│  ├─ ProgressRing.tsx           # Circular completion-rate ring
│  ├─ CalendarHeatmap.tsx        # GitHub-style 16-week grid
│  └─ FrequencyPicker.tsx        # Daily vs. weekday picker
├─ lib/
│  ├─ types.ts                   # Habit, Completion, Settings, Stats types
│  ├─ streak.ts                  # PURE streak engine (date + streak logic)
│  ├─ streak.test.ts             # 13 unit tests for the streak engine
│  └─ store.tsx                  # React context store + localStorage persistence
└─ package.json
```

---

## Pages & Navigation

| Route | Page | Purpose |
|---|---|---|
| `/` | Landing | Value proposition + entry points. |
| `/dashboard` | Dashboard | All active habits with today's status and quick "mark done". |
| `/habits` | My Habits | Full list with active/archived toggle and category filter. |
| `/habits/new` | New Habit | Create a habit (name, category, frequency, start date, reminder). |
| `/habits/[id]` | Habit Details | Stats overview, heatmap, recent completions, archive/reactivate. |
| `/habits/[id]/edit` | Edit Habit | Change any habit field. |
| `/stats` | Statistics | Global summary + per-habit rates, streaks, and heatmap. |
| `/settings` | Settings | Preferences, export/import backup, reset data. |

---

## How It Works

### Data Model

Everything is typed in `lib/types.ts`:

```ts
type Frequency = { type: 'daily' } | { type: 'weekly'; days: number[] }; // days: 0=Sun..6=Sat

type Habit = {
  id: string;
  name: string;
  category: string;              // Health, Fitness, Learning, ...
  frequency: Frequency;
  reminder: { time: string; enabled: boolean };
  startDate: string;             // YYYY-MM-DD
  status: 'active' | 'archived'; // soft-delete flag
  createdAt: string;
};

type Completion = { habitId: string; date: string }; // date: YYYY-MM-DD

type Settings = { weekStart: number; darkMode: boolean };

type Stats = { currentStreak; longestStreak; completionRate; totalCompletions; daysTracked; doneToday; dueToday; };
```

### Business Rules

The rules from the requirements doc are enforced in the streak engine and store:

| Rule | Enforcement |
|---|---|
| **One completion per habit per date** | Store keeps a `Set<"habitId|date">`-style dedup — a `Completion` is keyed by `(habitId, date)`; toggling removes rather than duplicates. |
| **Archive ≠ delete** | Habits have a `status` flag. Archived habits stay visible and **keep their history in statistics**. |
| **Streak breaks on a missed due day** | The streak engine stops counting at the first missed scheduled day. |
| **Future dates rejected** | The UI only lets you mark past/today dates complete. |
| **Start-date respected** | Nothing before `startDate` counts toward streaks or rates. |

### The Streak Engine

`lib/streak.ts` is a **pure, dependency-free module** — no React, no storage, no I/O. This is deliberate: it is the highest business-rule density in the app and must be independently testable.

Key functions:

- `currentStreak(habit, completions, today)` — walks **backward** from today. If today is due but **not yet completed**, it counts through yesterday instead (a pending today never kills your streak). Stops at the first due day that is missing.
- `longestStreak(...)` — walks **forward** from `startDate` to today, tracking the longest run of completed due days.
- `completionRate(...)` — `completed due days ÷ total due days` since `startDate`.
- `buildStats(...)` — composes all of the above plus counts.

How the algorithm treats a **weekly** habit (e.g. Mon/Wed/Fri): it only "resets" a streak on a day the habit is actually scheduled. Non-scheduled days are skipped entirely, so a weekly habit's streak correctly spans weeks.

Example — daily habit, today is Wednesday, completed Mon–Wed, missed Thursday:
```
Wed ✓  Tue ✓  Mon ✓  Sun ✓(earlier...)  -> streak = 4
```
If today (Wed) is not done yet but Mon+Tue are: streak still counts through Tuesday → `2`.

### Statistics

- **Dashboard / list**: current streak badge + completion-rate ring per habit.
- **Habit Details**: current/longest streak, completion count, days tracked, 16-week calendar heatmap, and a list of recent completions (each removable).
- **Statistics page**: global summary (active habits, completed today, total completions, average completion rate) plus a per-habit breakdown and heatmap. **Archived habits are included** — archiving never erases history.

### Persistence

All state lives in the browser via `localStorage` under three keys:

| Key | Contents |
|---|---|
| `habit-tracker:habits` | Array of `Habit` |
| `habit-tracker:completions` | Array of `Completion` |
| `habit-tracker:settings` | `Settings` |

`lib/store.tsx` exposes a React context (`useStore()`) that wraps all reads/writes, keeps state in memory, and persists on every change via `useEffect`. The store is mounted once in the root layout, so every page reads the same live data.

**Backup & restore** (in `/settings`):
- **Export** downloads a `habit-tracker-backup-YYYY-MM-DD.json` file containing habits, completions, and settings.
- **Import** restores from a previously exported file.
- **Reset** wipes everything (with a confirmation dialog).

---

## Getting Started

Prerequisites: **Node.js 20.9+** (developed on v24).

```bash
cd habit-tracker
npm install

# Development (with hot reload)
npm run dev
# → http://localhost:3000

# Production build + start
npm run build
npm run start
```

---

## Scripts

| Script | Command | Description |
|---|---|---|
| dev | `npm run dev` | Start dev server (Turbopack, hot reload). |
| build | `npm run build` | Production build with type-checking. |
| start | `npm run start` | Serve the production build. |
| lint | `npm run lint` | Run ESLint (flat config). |
| test | `npm run test` | Run Vitest unit tests once. |

---

## Testing

`lib/streak.ts` is covered by **13 unit tests** in `lib/streak.test.ts`:

- `isDueOn` — daily always due; weekly respects weekday list.
- `currentStreak` — zero when nothing done; consecutive days; breaks on a miss; pending-today counting; start-date boundary; weekly weekdays-only runs.
- `longestStreak` — max run across a break; weekly spans weeks.
- `completionRate` — percentage; zero before start date.
- `buildStats` — full aggregation (streak + counts + today's state).

```bash
npm run test
```

---

## Security & Privacy

- **No credentials or secrets** — there is nothing to transmit; no server-side storage.
- **No network required** — the core flows work fully offline.
- **All data stays on the device** in `localStorage`.
- Because there are no accounts, there is no session handling, RLS, or password hashing — by design (see [Why Local-First](#why-local-first-no-auth)).

---

## Future Enhancements

- Multi-device sync / accounts (the auth tier deferred in Phase 1).
- Custom recurrence schedules beyond daily/weekly.
- Push notifications for reminders (in-app reminders already exist).
- Gamification and shared/social habits.
- IndexedDB migration for very large histories.

---

## License

Private project — source kept in the `karishmakhan1314-blip/habit-tracker` repository.
