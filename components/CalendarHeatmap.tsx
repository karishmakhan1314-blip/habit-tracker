'use client';

import { useMemo } from 'react';
import type { Completion, Habit } from '@/lib/types';
import { addDays, completionSet, isDueOn, parseKey, todayKey } from '@/lib/streak';

const WEEKS = 16;
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarHeatmap({
  habit,
  completions,
}: {
  habit: Habit;
  completions: Completion[];
}) {
  const { cells, months } = useMemo(() => {
    const today = todayKey();
    const end = parseKey(today);
    const start = parseKey(addDays(today, -(WEEKS * 7 - 1)));
    const done = completionSet(habit, completions);

    const cells: { key: string; day: number; date: Date; state: string }[] = [];
    const months: { label: string; width: number }[] = [];
    let lastMonthLabel: string | null = null;
    let cursor = new Date(start);

    while (cursor <= end) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      const state = done.has(key)
        ? 'done'
        : isDueOn(habit.frequency, key)
          ? 'missed'
          : 'not-due';
      cells.push({ key, day: cursor.getDate(), date: new Date(cursor), state });

      const label = cursor.toLocaleString('en-US', { month: 'short' });
      if (label !== lastMonthLabel) {
        months.push({ label, width: 0 });
        lastMonthLabel = label;
      }
      months[months.length - 1].width += 1;

      const next = new Date(cursor);
      next.setDate(next.getDate() + 1);
      cursor = next;
    }
    return { cells, months };
  }, [habit, completions]);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-max">
        <div className="mb-1 flex gap-1 pl-8">
          {months.map((m, i) => (
            <span
              key={i}
              className="text-[11px] font-medium text-zinc-500"
              style={{ width: `${m.width * 12}px` }}
            >
              {m.label}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          <div className="flex flex-col justify-between pr-1 text-[10px] text-zinc-400">
            {DAY_LABELS.slice(0, 7).map((d, i) => (
              <span key={i} className="h-3 leading-3">
                {d}
              </span>
            ))}
          </div>
          <div className="flex gap-1">
            {Array.from({ length: WEEKS }).map((_, week) => (
              <div key={week} className="flex flex-col gap-1">
                {cells.slice(week * 7, week * 7 + 7).map((cell) => (
                  <div
                    key={cell.key}
                    title={`${cell.key} — ${
                      cell.state === 'done'
                        ? 'completed'
                        : cell.state === 'missed'
                          ? 'due, not completed'
                          : 'not scheduled'
                    }`}
                    className={`h-3 w-3 rounded-[3px] ${
                      cell.state === 'done'
                        ? 'bg-emerald-500'
                        : cell.state === 'missed'
                          ? 'bg-red-200'
                          : 'bg-zinc-200'
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex items-center justify-end gap-2 text-[10px] text-zinc-500">
          Less
          <span className="h-2.5 w-2.5 rounded-sm bg-zinc-200" />
          <span className="h-2.5 w-2.5 rounded-sm bg-red-200" />
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          More
        </div>
      </div>
    </div>
  );
}