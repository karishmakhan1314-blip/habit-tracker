'use client';

import type { Frequency } from '@/lib/types';
import { useEffect, useState } from 'react';

const DAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

export function FrequencyPicker({
  value,
  onChange,
}: {
  value: Frequency;
  onChange: (f: Frequency) => void;
}) {
  const [type, setType] = useState<'daily' | 'weekly'>(value.type);
  const [days, setDays] = useState<number[]>(
    value.type === 'weekly' ? value.days : [1],
  );

  useEffect(() => {
    onChange(type === 'daily' ? { type: 'daily' } : { type: 'weekly', days });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, days]);

  const toggleDay = (d: number) => {
    setDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort(),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {(['daily', 'weekly'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition ${
              type === t
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {t === 'daily' ? 'Every day' : 'On selected days'}
          </button>
        ))}
      </div>
      {type === 'weekly' && (
        <div className="flex flex-wrap gap-2">
          {DAYS.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => toggleDay(d.value)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                days.includes(d.value)
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}