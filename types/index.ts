export type ActivityCategory = 'Python' | 'Trading' | 'Training' | 'Sports' | 'Reading' | 'Study' | 'Other';

export function getLocalDate(date?: Date): string {
  const d = date || new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getLocalDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDate(d);
}

export function getDateFromISO(isoString: string): string {
  return isoString.split('T')[0];
}

export interface Activity {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  category: ActivityCategory;
  duration: number;
  status: 'Not started' | 'In progress' | 'Done';
  completed: boolean;
  source?: 'activity' | 'razbor';
  youtubeUrl?: string;
  razborType?: string;
}

export interface TimerState {
  isRunning: boolean;
  category: ActivityCategory;
  startTime: number | null;
  elapsed: number;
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

const CATEGORY_KEYWORDS: Record<ActivityCategory, string[]> = {
  Python: ['python', 'код', 'програм', 'разработк', 'coding', 'dev'],
  Trading: ['trading', 'трейдинг', 'разбор', 'позици', 'geek', 'market', 'аналитик', 'график'],
  Training: ['трениров', 'трен', 'training', 'workout', 'фитнес', 'gym', 'силов'],
  Sports: ['спорт', 'зал', 'бег', 'sport', 'football', 'футбол', 'баскетбол', 'плаван'],
  Reading: ['курс', 'изуч', 'книг', 'чтен', 'reading', 'learn', 'урок', 'лекц'],
  Study: ['репетитор', 'д/з', 'домашк', 'информатик', 'математик', 'учеб', 'школ', 'exam', 'экзамен'],
  Other: [],
};

export function loadCustomMappings(): Record<string, ActivityCategory> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem('category_mappings');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function saveCustomMapping(name: string, category: ActivityCategory): void {
  const mappings = loadCustomMappings();
  mappings[name.trim().toLowerCase()] = category;
  localStorage.setItem('category_mappings', JSON.stringify(mappings));
}

export function categorizeActivity(name: string): ActivityCategory {
  const lower = name.trim().toLowerCase();
  const customMappings = loadCustomMappings();

  if (customMappings[lower]) {
    return customMappings[lower];
  }

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (category === 'Other') continue;
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return category as ActivityCategory;
      }
    }
  }

  return 'Other';
}
