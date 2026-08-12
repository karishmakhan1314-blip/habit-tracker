'use client';

export function StreakBadge({ streak }: { streak: number }) {
  if (streak <= 0) return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700"
      title={`Current streak: ${streak} days`}
    >
      <span aria-hidden="true">🔥</span>
      {streak} day{streak === 1 ? '' : 's'}
    </span>
  );
}