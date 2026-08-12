'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { buildStats, todayKey } from '@/lib/streak';
import { StreakBadge } from './StreakBadge';
import { ProgressRing } from './ProgressRing';
import type { Habit } from '@/lib/types';

export function HabitCard({ habit }: { habit: Habit }) {
  const { completions, toggleCompletion } = useStore();
  const stats = buildStats(habit, completions, todayKey());

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link
              href={`/habits/${habit.id}`}
              className="truncate text-base font-semibold text-zinc-900 hover:text-emerald-700"
            >
              {habit.name}
            </Link>
            {habit.status === 'archived' && (
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                archived
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            {habit.category}
            {habit.frequency.type === 'weekly'
              ? ` · weekly`
              : ' · daily'}
          </p>
        </div>
        <StreakBadge streak={stats.currentStreak} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <ProgressRing value={stats.completionRate} size={56} stroke={6} />
        <button
          onClick={() => toggleCompletion(habit.id)}
          disabled={habit.status === 'archived'}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            stats.doneToday
              ? 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {stats.doneToday ? '✓ Done today' : 'Mark done'}
        </button>
      </div>

      <div className="flex justify-end">
        <Link
          href={`/habits/${habit.id}/edit`}
          className="text-xs font-medium text-zinc-500 hover:text-emerald-700"
        >
          Edit →
        </Link>
      </div>
    </div>
  );
}