'use client';

import { notFound } from 'next/navigation';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { HabitForm } from '@/components/HabitForm';
import { useStore } from '@/lib/store';

export default function EditHabitPage() {
  const params = useParams<{ id: string }>();
  const { habits } = useStore();
  const habit = habits.find((h) => h.id === params.id);

  if (!habit) {
    notFound();
  }

  return (
    <Shell>
      <div className="mb-6">
        <Link href={`/habits/${habit.id}`} className="text-sm text-zinc-500 hover:text-emerald-700">
          ← Back to habit
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Edit Habit</h1>
      </div>
      <div className="max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <HabitForm habit={habit} />
      </div>
    </Shell>
  );
}