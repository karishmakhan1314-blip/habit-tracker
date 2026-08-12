'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { CalendarHeatmap } from '@/components/CalendarHeatmap';
import { useStore } from '@/lib/store';
import { buildStats, todayKey } from '@/lib/streak';

export default function StatsPage() {
  const { habits, completions } = useStore();
  const [habitId, setHabitId] = useState<string>(() => habits[0]?.id ?? '');

  const allHabits = habits;
  const habit = allHabits.find((h) => h.id === habitId) ?? allHabits[0];
  const stats = habit ? buildStats(habit, completions, todayKey()) : null;

  const summary = useMemo(() => {
    if (allHabits.length === 0) return null;
    const today = todayKey();
    const active = allHabits.filter((h) => h.status === 'active');
    const avgRate =
      active.length === 0
        ? 0
        : Math.round(
            active.reduce((sum, h) => sum + buildStats(h, completions, today).completionRate, 0) /
              active.length,
          );
    const totalCompletions = completions.length;
    const doneToday = active.filter((h) => buildStats(h, completions, today).doneToday).length;
    return { avgRate, totalCompletions, doneToday, activeCount: active.length };
  }, [allHabits, completions]);

  return (
    <Shell>
      <h1 className="text-2xl font-bold">Statistics</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Includes archived habits — archiving never erases history.
      </p>

      {allHabits.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-zinc-500">No habits to show statistics for yet.</p>
          <Link
            href="/habits/new"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Create your first habit
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Active habits', value: String(summary?.activeCount ?? 0) },
              { label: 'Completed today', value: `${summary?.doneToday ?? 0} / ${summary?.activeCount ?? 0}` },
              { label: 'Total completions', value: String(summary?.totalCompletions ?? 0) },
              { label: 'Avg. completion rate', value: `${summary?.avgRate ?? 0}%` },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-zinc-200 bg-white p-4 text-center shadow-sm">
                <p className="text-2xl font-bold text-zinc-900">{s.value}</p>
                <p className="mt-1 text-xs text-zinc-500">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-zinc-700">Habit</label>
            <select
              value={habit?.id ?? ''}
              onChange={(e) => setHabitId(e.target.value)}
              className="w-full max-w-md rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700"
            >
              {allHabits.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                  {h.status === 'archived' ? ' (archived)' : ''}
                </option>
              ))}
            </select>
          </div>

          {habit && stats && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Current streak', value: `${stats.currentStreak}` },
                  { label: 'Longest streak', value: `${stats.longestStreak}` },
                  { label: 'Completion rate', value: `${stats.completionRate}%` },
                  { label: 'Completions', value: `${stats.totalCompletions}` },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-zinc-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-2xl font-bold text-emerald-600">{s.value}</p>
                    <p className="mt-1 text-xs text-zinc-500">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold">Last 16 weeks</h2>
                <CalendarHeatmap habit={habit} completions={completions} />
              </div>
            </div>
          )}
        </>
      )}
    </Shell>
  );
}