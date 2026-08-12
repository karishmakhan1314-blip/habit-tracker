'use client';

import { useParams, useRouter, notFound } from 'next/navigation';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { StreakBadge } from '@/components/StreakBadge';
import { ProgressRing } from '@/components/ProgressRing';
import { CalendarHeatmap } from '@/components/CalendarHeatmap';
import { useStore } from '@/lib/store';
import { buildStats, todayKey } from '@/lib/streak';

export default function HabitDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { habits, completions, archiveHabit, reactivateHabit, removeCompletion, toggleCompletion } =
    useStore();
  const habit = habits.find((h) => h.id === params.id);

  if (!habit) {
    notFound();
  }

  const stats = buildStats(habit, completions, todayKey());
  const recent = completions
    .filter((c) => c.habitId === habit.id)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 20);

  const habitId = habit.id;
  const isActive = habit.status === 'active';

  function onArchive() {
    if (isActive) {
      archiveHabit(habitId);
    } else {
      reactivateHabit(habitId);
    }
    router.refresh();
  }

  return (
    <Shell>
      <div className="mb-6">
        <Link href="/habits" className="text-sm text-zinc-500 hover:text-emerald-700">
          ← Back to habits
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">{habit.name}</h1>
          <StreakBadge streak={stats.currentStreak} />
          {habit.status === 'archived' && (
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-500">
              archived
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-zinc-500">
          {habit.category}
          {habit.frequency.type === 'weekly'
            ? ` · weekly (${habit.frequency.days.length} days/week)`
            : ' · daily'}
          {' · started '}
          {habit.startDate}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center gap-4">
            <ProgressRing value={stats.completionRate} size={96} stroke={10} />
            <button
              onClick={() => toggleCompletion(habit.id)}
              disabled={habit.status === 'archived'}
              className={`w-full rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                stats.doneToday
                  ? 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {stats.doneToday ? '✓ Completed today' : 'Mark done today'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold">Overview</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Current streak', value: `${stats.currentStreak} days` },
              { label: 'Longest streak', value: `${stats.longestStreak} days` },
              { label: 'Completions', value: `${stats.totalCompletions}` },
              { label: 'Days tracked', value: `${stats.daysTracked}` },
            ].map((s) => (
              <div key={s.label} className="rounded-lg bg-zinc-50 p-3 text-center">
                <p className="text-xl font-bold text-zinc-900">{s.value}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Calendar heatmap</h2>
        <CalendarHeatmap habit={habit} completions={completions} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Recent completions</h2>
          {recent.length === 0 ? (
            <p className="text-sm text-zinc-500">No completions yet.</p>
          ) : (
            <ul className="space-y-2">
              {recent.map((c) => (
                <li
                  key={c.date}
                  className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-sm"
                >
                  <span className="text-zinc-700">{c.date}</span>
                  <button
                    onClick={() => removeCompletion(habit.id, c.date)}
                    className="text-xs font-medium text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Actions</h2>
          <div className="flex flex-col gap-2">
            <Link
              href={`/habits/${habit.id}/edit`}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Edit habit
            </Link>
            <button
              onClick={onArchive}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              {habit.status === 'active' ? 'Archive habit' : 'Reactivate habit'}
            </button>
            {habit.status === 'archived' && (
              <p className="text-xs text-zinc-500">
                Archived habits keep their history and stay in statistics.
              </p>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}