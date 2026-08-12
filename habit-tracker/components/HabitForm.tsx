'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES, useStore } from '@/lib/store';
import { FrequencyPicker } from './FrequencyPicker';
import { todayKey } from '@/lib/streak';
import type { Frequency, Habit } from '@/lib/types';

export function HabitForm({ habit }: { habit?: Habit }) {
  const router = useRouter();
  const { addHabit, updateHabit } = useStore();
  const [name, setName] = useState(habit?.name ?? '');
  const [category, setCategory] = useState(habit?.category ?? CATEGORIES[0]);
  const [frequency, setFrequency] = useState<Frequency>(
    habit?.frequency ?? { type: 'daily' },
  );
  const [reminderEnabled, setReminderEnabled] = useState(habit?.reminder.enabled ?? false);
  const [reminderTime, setReminderTime] = useState(habit?.reminder.time ?? '07:00');
  const [startDate, setStartDate] = useState(habit?.startDate ?? todayKey());
  const [error, setError] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a habit name.');
      return;
    }
    if (frequency.type === 'weekly' && frequency.days.length === 0) {
      setError('Select at least one day for a weekly habit.');
      return;
    }
    if (habit) {
      updateHabit(habit.id, {
        name: name.trim(),
        category,
        frequency,
        reminder: { enabled: reminderEnabled, time: reminderTime },
        startDate,
      });
    } else {
      addHabit({
        name: name.trim(),
        category,
        frequency,
        reminder: { enabled: reminderEnabled, time: reminderTime },
        startDate,
      });
    }
    router.push('/habits');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">
          Habit name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Read for 20 minutes"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">Frequency</label>
        <FrequencyPicker value={frequency} onChange={setFrequency} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700">Start date</label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
        <label className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-700">Daily reminder</span>
          <input
            type="checkbox"
            checked={reminderEnabled}
            onChange={(e) => setReminderEnabled(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
        </label>
        {reminderEnabled && (
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          />
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          {habit ? 'Save changes' : 'Create habit'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/habits')}
          className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}