'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/habits', label: 'My Habits' },
  { href: '/stats', label: 'Statistics' },
  { href: '/settings', label: 'Settings' },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { habits } = useStore();
  const activeCount = habits.filter((h) => h.status === 'active').length;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-600 text-white">
              ✓
            </span>
            Habit Tracker
          </Link>
          <nav className="flex items-center gap-1">
            {NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-zinc-400">
        {activeCount} active habit{activeCount === 1 ? '' : 's'} · Local-only, no account
      </footer>
    </div>
  );
}