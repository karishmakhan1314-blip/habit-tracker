'use client';

import Link from 'next/link';
import Shell from '@/components/Shell';
import { HabitForm } from '@/components/HabitForm';

export default function NewHabitPage() {
  return (
    <Shell>
      <div className="mb-6">
        <Link href="/habits" className="text-sm text-zinc-500 hover:text-emerald-700">
          ← Back to habits
        </Link>
        <h1 className="mt-1 text-2xl font-bold">New Habit</h1>
      </div>
      <div className="max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <HabitForm />
      </div>
    </Shell>
  );
}