import { Activity } from '@/types';

const CACHE_KEY = 'productivity_dashboard_cache';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CacheData {
  activities: Activity[];
  timestamp: number;
}

export function getCachedActivities(): Activity[] | null {
  if (typeof window === 'undefined') return null;

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const data: CacheData = JSON.parse(cached);
    if (Date.now() - data.timestamp > CACHE_TTL) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return data.activities;
  } catch {
    return null;
  }
}

export function setCachedActivities(activities: Activity[]): void {
  if (typeof window === 'undefined') return;

  try {
    const data: CacheData = {
      activities,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to cache activities:', error);
  }
}

export function clearCache(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
}

export function getTimerState(): { isRunning: boolean; category: string; startTime: number | null } | null {
  if (typeof window === 'undefined') return null;

  try {
    const timer = localStorage.getItem('timer_state');
    return timer ? JSON.parse(timer) : null;
  } catch {
    return null;
  }
}

export function setTimerState(state: { isRunning: boolean; category: string; startTime: number | null }): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('timer_state', JSON.stringify(state));
}

export function clearTimerState(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('timer_state');
}
