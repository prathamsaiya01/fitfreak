import type { WeeklyData } from '@/types';

export interface DailyActivitySnapshot {
  steps: number;
  calories: number;
  distance: number;
  xp: number;
}

const STORAGE_KEY = 'fitfreak-activity-history';
const UPDATE_EVENT = 'fitfreak-activity-updated';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getWeekdayLabel(date: Date) {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function readHistory(): Record<string, DailyActivitySnapshot> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, DailyActivitySnapshot>;
  } catch {
    return {};
  }
}

function writeHistory(history: Record<string, DailyActivitySnapshot>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function getTodayActivity(): DailyActivitySnapshot {
  const history = readHistory();
  return history[getTodayKey()] ?? {
    steps: 0,
    calories: 0,
    distance: 0,
    xp: 0,
  };
}

export function setTodayActivity(activity: DailyActivitySnapshot) {
  const history = readHistory();
  history[getTodayKey()] = activity;
  writeHistory(history);
}

export function subscribeToActivityUpdates(callback: () => void) {
  window.addEventListener(UPDATE_EVENT, callback);
  return () => window.removeEventListener(UPDATE_EVENT, callback);
}

export function getWeeklyActivityData(): WeeklyData[] {
  const history = readHistory();
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = date.toISOString().slice(0, 10);
    const activity = history[key] ?? { steps: 0, calories: 0, distance: 0, xp: 0 };

    return {
      day: getWeekdayLabel(date),
      steps: activity.steps,
      calories: activity.calories,
      distance: activity.distance,
      xp: activity.xp,
    };
  });
}
