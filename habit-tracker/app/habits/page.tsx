'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { HabitCard } from '@/components/HabitCard';
import { useStore } from '@/lib/store';

export default function HabitsPage() {
  const { habits } = useStore();
  const [filter, setFilter] = useState<'active' | 'archived'>('active');
  const [category, setCategory] = useState('all');

  const categories = useMemo(
    () => Array.from(new Set(habits.map((h) => h.category))).sort(),
    [habits],
  );

  const visible = habits.filter(
    (h) =>
      h.status === filter &&
      (category === 'all' || h.category === category),
  );

  return (
    <Shell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Habits</h1>
          <p className="text-sm text-zinc-500">
            {habits.length} total · {habits.filter((h) => h.status === 'active').length} active
          </p>
        </div>
        <Link
          href="/habits/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + New habit
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-zinc-300 bg-white p-0.5">
          {(['active', 'archived'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                filter === f ? 'bg-emerald-600 text-white' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-700"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-zinc-500">
            {filter === 'active' ? 'No active habits.' : 'No archived habits.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}
    </Shell>
  );
}