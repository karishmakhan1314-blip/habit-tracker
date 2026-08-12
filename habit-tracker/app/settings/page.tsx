'use client';

import { useState } from 'react';
import Shell from '@/components/Shell';
import { useStore } from '@/lib/store';

export default function SettingsPage() {
  const { settings, updateSettings, exportData, importData, resetAll } = useStore();
  const [status, setStatus] = useState<string | null>(null);

  function onExport() {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Backup downloaded.');
  }

  function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importData(String(reader.result));
        setStatus('Data imported successfully.');
      } catch {
        setStatus('Import failed: invalid backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function onReset() {
    if (window.confirm('Delete ALL habits and completions? This cannot be undone.')) {
      resetAll();
      setStatus('All data cleared.');
    }
  }

  return (
    <Shell>
      <h1 className="text-2xl font-bold">Profile & Settings</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Local-only app — there is no account or profile stored anywhere else.
      </p>

      <div className="mt-6 space-y-6">
        <section className="max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Preferences</h2>
          <div className="mt-4 space-y-4">
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-700">Week starts on</span>
              <select
                value={settings.weekStart}
                onChange={(e) => updateSettings({ weekStart: Number(e.target.value) })}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-700"
              >
                <option value={0}>Sunday</option>
                <option value={1}>Monday</option>
                <option value={6}>Saturday</option>
              </select>
            </label>
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-700">Dark mode</span>
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(e) => updateSettings({ darkMode: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
          </div>
        </section>

        <section className="max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Backup</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Your data lives only in this browser. Export a backup file to keep it safe.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={onExport}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Export data
            </button>
            <label className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50">
              Import data
              <input type="file" accept="application/json" onChange={onImport} className="hidden" />
            </label>
          </div>
        </section>

        <section className="max-w-lg rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-lg font-semibold text-red-700">Danger zone</h2>
          <p className="mt-1 text-sm text-red-600">
            Permanently delete all local data. There is no undo.
          </p>
          <button
            onClick={onReset}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Reset all data
          </button>
        </section>

        {status && (
          <p role="status" className="text-sm font-medium text-emerald-700">
            {status}
          </p>
        )}
      </div>
    </Shell>
  );
}