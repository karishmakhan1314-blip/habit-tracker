'use client';

import Link from 'next/link';
import Shell from '@/components/Shell';
import { HabitCard } from '@/components/HabitCard';
import { useStore } from '@/lib/store';

export default function DashboardPage() {
  const { habits } = useStore();
  const active = habits.filter((h) => h.status === 'active');

  return (
    <Shell>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-zinc-500">Your habits for today</p>
        </div>
        <Link
          href="/habits/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + New habit
        </Link>
      </div>

      {active.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-zinc-800">No active habits yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Create your first habit to start building a streak.
          </p>
          <Link
            href="/habits/new"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Create your first habit
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {active.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}
    </Shell>
  );
}