'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Completion, Habit, Settings } from './types';
import { todayKey } from './streak';

const HABITS_KEY = 'habit-tracker:habits';
const COMPLETIONS_KEY = 'habit-tracker:completions';
const SETTINGS_KEY = 'habit-tracker:settings';

export const CATEGORIES = [
  'Health',
  'Fitness',
  'Learning',
  'Work',
  'Mindfulness',
  'Finance',
  'Social',
  'Other',
];

const DEFAULT_SETTINGS: Settings = { weekStart: 1, darkMode: false };

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function persist(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

type Store = {
  habits: Habit[];
  completions: Completion[];
  settings: Settings;
  addHabit: (input: Omit<Habit, 'id' | 'createdAt' | 'status'>) => Habit;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  archiveHabit: (id: string) => void;
  reactivateHabit: (id: string) => void;
  toggleCompletion: (habitId: string, date?: string) => void;
  removeCompletion: (habitId: string, date: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  exportData: () => string;
  importData: (raw: string) => void;
  resetAll: () => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>(() => load(HABITS_KEY, []));
  const [completions, setCompletions] = useState<Completion[]>(() =>
    load(COMPLETIONS_KEY, []),
  );
  const [settings, setSettings] = useState<Settings>(() =>
    load(SETTINGS_KEY, DEFAULT_SETTINGS),
  );

  useEffect(() => persist(HABITS_KEY, habits), [habits]);
  useEffect(() => persist(COMPLETIONS_KEY, completions), [completions]);
  useEffect(() => persist(SETTINGS_KEY, settings), [settings]);

  const addHabit = useCallback(
    (input: Omit<Habit, 'id' | 'createdAt' | 'status'>): Habit => {
      const habit: Habit = {
        ...input,
        id: uid(),
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      setHabits((hs) => [...hs, habit]);
      return habit;
    },
    [],
  );

  const updateHabit = useCallback((id: string, patch: Partial<Habit>) => {
    setHabits((hs) => hs.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  const archiveHabit = useCallback((id: string) => {
    setHabits((hs) => hs.map((h) => (h.id === id ? { ...h, status: 'archived' } : h)));
  }, []);

  const reactivateHabit = useCallback((id: string) => {
    setHabits((hs) => hs.map((h) => (h.id === id ? { ...h, status: 'active' } : h)));
  }, []);

  const toggleCompletion = useCallback((habitId: string, date?: string) => {
    const key = date ?? todayKey();
    setCompletions((cs) =>
      cs.some((c) => c.habitId === habitId && c.date === key)
        ? cs.filter((c) => !(c.habitId === habitId && c.date === key))
        : [...cs, { habitId, date: key }],
    );
  }, []);

  const removeCompletion = useCallback((habitId: string, date: string) => {
    setCompletions((cs) =>
      cs.filter((c) => !(c.habitId === habitId && c.date === date)),
    );
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const exportData = useCallback(() => {
    return JSON.stringify({ habits, completions, settings, exportedAt: new Date().toISOString() }, null, 2);
  }, [habits, completions, settings]);

  const importData = useCallback((raw: string) => {
    const parsed = JSON.parse(raw) as { habits?: Habit[]; completions?: Completion[]; settings?: Settings };
    if (parsed.habits) setHabits(parsed.habits);
    if (parsed.completions) setCompletions(parsed.completions);
    if (parsed.settings) setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
  }, []);

  const resetAll = useCallback(() => {
    setHabits([]);
    setCompletions([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo(
    () => ({
      habits,
      completions,
      settings,
      addHabit,
      updateHabit,
      archiveHabit,
      reactivateHabit,
      toggleCompletion,
      removeCompletion,
      updateSettings,
      exportData,
      importData,
      resetAll,
    }),
    [
      habits,
      completions,
      settings,
      addHabit,
      updateHabit,
      archiveHabit,
      reactivateHabit,
      toggleCompletion,
      removeCompletion,
      updateSettings,
      exportData,
      importData,
      resetAll,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}