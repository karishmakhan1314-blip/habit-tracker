import type { Completion, Frequency, Habit, Stats } from './types';

export const MS_PER_DAY = 86400000;

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(now?: Date): string {
  return toDateKey(now ?? new Date());
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, delta: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function diffDays(a: string, b: string): number {
  return Math.round((parseKey(a).getTime() - parseKey(b).getTime()) / MS_PER_DAY);
}

export function isDueOn(frequency: Frequency, dateKey: string): boolean {
  if (frequency.type === 'daily') return true;
  const day = parseKey(dateKey).getDay();
  return frequency.days.includes(day);
}

export function completionSet(habit: Habit, completions: Completion[]): Set<string> {
  const set = new Set<string>();
  for (const c of completions) {
    if (c.habitId === habit.id) set.add(c.date);
  }
  return set;
}

/**
 * Pure streak engine. All business rules live here and are unit-tested
 * in isolation (no React, no storage).
 */

function streakDays(habit: Habit, completions: Completion[], today: string): string[] {
  const done = completionSet(habit, completions);
  const streak: string[] = [];
  const startKey = habit.startDate;

  let cursor = today;
  // Today may still be pending (habit due but not completed yet).
  // Count the streak through the last completed due day.
  if (isDueOn(habit.frequency, cursor) && !done.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  while (cursor >= startKey) {
    if (isDueOn(habit.frequency, cursor)) {
      if (done.has(cursor)) streak.push(cursor);
      else break;
    }
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function currentStreak(habit: Habit, completions: Completion[], today: string): number {
  return streakDays(habit, completions, today).length;
}

/** Iterate every day from startDate through today and find the longest run of completed due days. */
export function longestStreak(habit: Habit, completions: Completion[], today: string): number {
  const done = completionSet(habit, completions);
  let best = 0;
  let run = 0;
  let cursor = habit.startDate;
  const todayKey = today;
  while (cursor <= todayKey) {
    if (isDueOn(habit.frequency, cursor)) {
      run = done.has(cursor) ? run + 1 : 0;
      best = Math.max(best, run);
    }
    cursor = addDays(cursor, 1);
  }
  return best;
}

export function completionRate(
  habit: Habit,
  completions: Completion[],
  today: string,
): number {
  const done = completionSet(habit, completions);
  const startKey = habit.startDate;
  if (today < startKey) return 0;
  let due = 0;
  let hit = 0;
  let cursor = startKey;
  while (cursor <= today) {
    if (isDueOn(habit.frequency, cursor)) {
      due++;
      if (done.has(cursor)) hit++;
    }
    cursor = addDays(cursor, 1);
  }
  return due === 0 ? 0 : Math.round((hit / due) * 100);
}

export function isCompletedOn(habit: Habit, completions: Completion[], dateKey: string): boolean {
  return completionSet(habit, completions).has(dateKey);
}

export function buildStats(habit: Habit, completions: Completion[], today: string): Stats {
  const doneToday = isCompletedOn(habit, completions, today);
  const dueToday = isDueOn(habit.frequency, today);
  return {
    currentStreak: currentStreak(habit, completions, today),
    longestStreak: longestStreak(habit, completions, today),
    completionRate: completionRate(habit, completions, today),
    totalCompletions: completions.filter((c) => c.habitId === habit.id).length,
    daysTracked: Math.max(0, diffDays(today, habit.startDate) + 1),
    doneToday,
    dueToday,
  };
}