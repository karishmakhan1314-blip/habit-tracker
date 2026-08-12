'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-white">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-emerald-600 text-3xl text-white shadow-lg">
          ✓
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
          Build habits that stick.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-600">
          Track your habits daily, watch your streaks grow, and see your progress
          with automatic statistics. Works offline — your data never leaves your
          device.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            Get started
          </Link>
          <Link
            href="/habits"
            className="rounded-xl border border-zinc-300 bg-white px-6 py-3 font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            View habits
          </Link>
        </div>
        <div className="mt-16 grid w-full max-w-xl grid-cols-1 gap-4 text-left sm:grid-cols-3">
          {[
            { title: 'Streaks', body: 'Automatic current & longest streak tracking.' },
            { title: 'Stats', body: 'Completion rates and a calendar heatmap.' },
            { title: 'Private', body: 'Local-first. No account, no cloud, no tracking.' },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-zinc-200 bg-white p-4">
              <h3 className="font-semibold text-zinc-900">{f.title}</h3>
              <p className="mt-1 text-sm text-zinc-600">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}