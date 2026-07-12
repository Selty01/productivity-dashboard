export type ActivityCategory = 'Python' | 'Trading' | 'Training' | 'Sports' | 'Reading' | 'Study' | 'Other';

export interface Activity {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  category: ActivityCategory;
  duration: number; // in minutes
  status: 'Not started' | 'In progress' | 'Done';
  completed: boolean;
}

export interface TimerState {
  isRunning: boolean;
  category: ActivityCategory;
  startTime: number | null;
  elapsed: number; // in seconds
}

export interface GamificationData {
  totalXP: number;
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  todayXP: number;
  streak: number;
  recordStreak: number;
  lastActivityDate: string | null;
}

export interface WeeklyStats {
  pythonHours: number;
  totalHours: number;
  activeDays: number;
  dailyData: DailyData[];
}

export interface DailyData {
  date: string;
  hours: number;
  category: ActivityCategory;
}

export interface CategoryMultiplier {
  category: ActivityCategory;
  multiplier: number;
  xpPerHour: number;
}

export const CATEGORY_MULTIPLIERS: CategoryMultiplier[] = [
  { category: 'Python', multiplier: 1.5, xpPerHour: 15 },
  { category: 'Trading', multiplier: 1.2, xpPerHour: 12 },
  { category: 'Training', multiplier: 1.3, xpPerHour: 13 },
  { category: 'Sports', multiplier: 1.4, xpPerHour: 14 },
  { category: 'Reading', multiplier: 1.1, xpPerHour: 11 },
  { category: 'Study', multiplier: 1.3, xpPerHour: 13 },
  { category: 'Other', multiplier: 0, xpPerHour: 0 },
];

export const CATEGORY_COLORS: Record<ActivityCategory, string> = {
  Python: '#8b5cf6',
  Trading: '#f97316',
  Training: '#3b82f6',
  Sports: '#22c55e',
  Reading: '#eab308',
  Study: '#06b6d4',
  Other: '#6b7280',
};

export const CATEGORY_ICONS: Record<ActivityCategory, string> = {
  Python: '🐍',
  Trading: '📈',
  Training: '📚',
  Sports: '💪',
  Reading: '📖',
  Study: '🎓',
  Other: '📌',
};

export function categorizeActivity(name: string): ActivityCategory {
  const lower = name.toLowerCase();

  if (lower.includes('python') || lower.includes('код') || lower.includes('програм')) {
    return 'Python';
  }
  if (lower.includes('трениров') || lower.includes('спорт') || lower.includes('зал') || lower.includes('бег')) {
    return 'Sports';
  }
  if (lower.includes('репетитор') || lower.includes('д/з') || lower.includes('домашк') || lower.includes('информатик') || lower.includes('математик') || lower.includes('учеб') || lower.includes('школ')) {
    return 'Study';
  }
  if (lower.includes('geek') || lower.includes('курс') || lower.includes('изуч') || lower.includes('книг') || lower.includes('чтен')) {
    return 'Reading';
  }
  if (lower.includes('разбор') || lower.includes('позици') || lower.includes('трейдинг')) {
    return 'Trading';
  }

  return 'Other';
}
