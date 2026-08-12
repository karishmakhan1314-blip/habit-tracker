import { describe, expect, it } from 'vitest';
import type { Completion, Frequency, Habit } from '../lib/types';
import {
  addDays,
  buildStats,
  completionRate,
  currentStreak,
  isDueOn,
  longestStreak,
  todayKey,
} from '../lib/streak';

function habit(overrides: Partial<Habit>, frequency: Frequency = { type: 'daily' }): Habit {
  return {
    id: 'h1',
    name: 'Read',
    category: 'Learning',
    frequency,
    reminder: { time: '07:00', enabled: false },
    startDate: '2026-01-01',
    createdAt: '2026-01-01T00:00:00Z',
    status: 'active',
    ...overrides,
  };
}

function c(day: number, habitId = 'h1'): Completion {
  return { habitId, date: dayKey(day) };
}

function dayKey(offsetFrom2026_03_01: number): string {
  return addDays('2026-03-01', offsetFrom2026_03_01);
}

describe('isDueOn', () => {
  it('daily is due every day', () => {
    expect(isDueOn({ type: 'daily' }, '2026-03-05')).toBe(true);
  });

  it('weekly respects weekday list', () => {
    // 2026-03-16 is a Monday
    const weekly: Frequency = { type: 'weekly', days: [1, 4] };
    expect(isDueOn(weekly, '2026-03-16')).toBe(true); // Mon
    expect(isDueOn(weekly, '2026-03-17')).toBe(false); // Tue
    expect(isDueOn(weekly, '2026-03-19')).toBe(true); // Thu
  });
});

describe('currentStreak', () => {
  it('is 0 when nothing completed', () => {
    const h = habit({});
    expect(currentStreak(h, [], todayKey(new Date('2026-03-10')))).toBe(0);
  });

  it('counts consecutive completed due days', () => {
    const h = habit({});
    const done = [c(0, 'h1'), c(-1, 'h1'), c(-2, 'h1')];
    expect(currentStreak(h, done, dayKey(0))).toBe(3);
  });

  it('breaks on a missed day', () => {
    const h = habit({});
    const done = [c(0, 'h1'), c(-1, 'h1'), c(-3, 'h1')];
    expect(currentStreak(h, done, dayKey(0))).toBe(2);
  });

  it('today pending (not completed) counts streak through yesterday', () => {
    const h = habit({});
    const done = [c(-1, 'h1'), c(-2, 'h1'), c(-3, 'h1')];
    expect(currentStreak(h, done, dayKey(0))).toBe(3);
  });

  it('does not count before startDate', () => {
    const h = habit({ startDate: dayKey(-1) });
    const done = [c(-2, 'h1'), c(-1, 'h1')];
    expect(currentStreak(h, done, dayKey(0))).toBe(1);
  });

  it('weekly habit streaks across weekdays-only due days', () => {
    const freq: Frequency = { type: 'weekly', days: [1, 3, 5] };
    const h = habit({ frequency: freq }, freq);
    // Wed 2026-03-04 (idx 3), Fri 03-06 (idx 5), Mon 03-09 (idx 8), Wed 03-11 (idx 10)
    const done = [c(3, 'h1'), c(5, 'h1'), c(8, 'h1'), c(10, 'h1')];
    // Today Fri 03-13 (idx 12) is due but pending -> streak counts through yesterday,
    // so the run is Wed 03-11, Mon 03-09, Fri 03-06, Wed 03-04 = 4
    expect(currentStreak(h, done, dayKey(12))).toBe(4);
  });
});

describe('longestStreak', () => {
  it('returns max run even with a break', () => {
    const h = habit({});
    const done = [c(0), c(-1), c(-2), c(-3), c(-4), c(-6), c(-7), c(-8), c(-9)];
    expect(longestStreak(h, done, dayKey(0))).toBe(5);
  });

  it('weekly longest streak spans weeks', () => {
    const freq: Frequency = { type: 'weekly', days: [1, 4] };
    const h = habit({ frequency: freq }, freq);
    // Mon 2026-03-09 = dayKey(8), Thu 03-12 = dayKey(11)
    // Mon 03-16 = dayKey(15), Thu 03-19 = dayKey(18)
    const done = [
      c(8, 'h1'),
      c(11, 'h1'),
      c(15, 'h1'),
      c(18, 'h1'),
    ];
    expect(longestStreak(h, done, dayKey(20))).toBe(4);
  });
});

describe('completionRate', () => {
  it('computes percentage of due days completed', () => {
    const h = habit({ startDate: dayKey(-9) });
    const rate = completionRate(h, [c(0), c(-2), c(-4), c(-6), c(-8)], dayKey(0));
    expect(rate).toBe(50);
  });

  it('returns 0 when before start date', () => {
    const h = habit({ startDate: dayKey(5) });
    expect(completionRate(h, [], dayKey(0))).toBe(0);
  });
});

describe('buildStats', () => {
  it('aggregates stats for a habit', () => {
    const h = habit({ startDate: dayKey(-9) });
    const stats = buildStats(h, [c(0), c(-1), c(-2), c(-4)], dayKey(0));
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
    expect(stats.totalCompletions).toBe(4);
    expect(stats.daysTracked).toBe(10);
    expect(stats.doneToday).toBe(true);
    expect(stats.dueToday).toBe(true);
  });
});