export type Frequency =
  | { type: 'daily' }
  | { type: 'weekly'; days: number[] };

export type Reminder = {
  time: string;
  enabled: boolean;
};

export type Habit = {
  id: string;
  name: string;
  category: string;
  frequency: Frequency;
  reminder: Reminder;
  startDate: string;
  status: 'active' | 'archived';
  createdAt: string;
};

export type Completion = {
  habitId: string;
  date: string;
};

export type Settings = {
  weekStart: number;
  darkMode: boolean;
};

export type Stats = {
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  totalCompletions: number;
  daysTracked: number;
  doneToday: boolean;
  dueToday: boolean;
};
