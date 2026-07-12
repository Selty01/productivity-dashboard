import { Activity, ActivityCategory, CATEGORY_MULTIPLIERS, GamificationData } from '@/types';

export function calculateXP(durationMinutes: number, category: ActivityCategory, streakDays: number): number {
  const hours = durationMinutes / 60;
  const categoryData = CATEGORY_MULTIPLIERS.find(c => c.category === category);
  const baseXPPerHour = 10;
  const categoryMultiplier = categoryData?.multiplier || 1;
  const streakMultiplier = Math.min(1 + streakDays * 0.1, 1.5);

  return Math.round(hours * baseXPPerHour * categoryMultiplier * streakMultiplier);
}

export function calculateLevel(totalXP: number): { level: number; xpInLevel: number; xpForNextLevel: number } {
  const level = Math.floor(Math.sqrt(totalXP / 100));
  const xpForCurrentLevel = level * level * 100;
  const xpForNextLevel = (level + 1) * (level + 1) * 100;
  const xpInLevel = totalXP - xpForCurrentLevel;

  return {
    level,
    xpInLevel,
    xpForNextLevel: xpForNextLevel - xpForCurrentLevel,
  };
}

export function calculateStreak(activities: Activity[]): { streak: number; recordStreak: number; lastActivityDate: string | null } {
  if (activities.length === 0) {
    return { streak: 0, recordStreak: 0, lastActivityDate: null };
  }

  const uniqueDates = [...new Set(activities.map(a => a.date.split('T')[0]))]
    .sort()
    .reverse();

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let streak = 0;
  let currentDate = today;

  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
    return { streak: 0, recordStreak: calculateRecordStreak(uniqueDates), lastActivityDate: uniqueDates[0] };
  }

  for (let i = 0; i < uniqueDates.length; i++) {
    if (uniqueDates[i] === currentDate) {
      streak++;
      const prevDate = new Date(currentDate);
      prevDate.setDate(prevDate.getDate() - 1);
      currentDate = prevDate.toISOString().split('T')[0];
    } else if (i === 0 && uniqueDates[i] === yesterday) {
      streak++;
      const prevDate = new Date(yesterday);
      prevDate.setDate(prevDate.getDate() - 1);
      currentDate = prevDate.toISOString().split('T')[0];
    } else {
      break;
    }
  }

  return {
    streak,
    recordStreak: Math.max(streak, calculateRecordStreak(uniqueDates)),
    lastActivityDate: uniqueDates[0],
  };
}

function calculateRecordStreak(sortedDates: string[]): number {
  if (sortedDates.length === 0) return 0;

  let record = 1;
  let current = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diffDays = (prev.getTime() - curr.getTime()) / 86400000;

    if (diffDays === 1) {
      current++;
      record = Math.max(record, current);
    } else if (diffDays > 1) {
      current = 1;
    }
  }

  return record;
}

export function calculateGamificationData(activities: Activity[]): GamificationData {
  const today = new Date().toISOString().split('T')[0];
  const todayActivities = activities.filter(a => a.date.split('T')[0] === today);

  const { streak, recordStreak, lastActivityDate } = calculateStreak(activities);

  const totalXP = activities.reduce((sum, a) => sum + calculateXP(a.duration, a.category, streak), 0);
  const todayXP = todayActivities.reduce((sum, a) => sum + calculateXP(a.duration, a.category, streak), 0);

  const { level, xpInLevel, xpForNextLevel } = calculateLevel(totalXP);

  return {
    totalXP,
    level,
    xpInLevel,
    xpForNextLevel,
    todayXP,
    streak,
    recordStreak,
    lastActivityDate,
  };
}

export function calculateWeeklyStats(activities: Activity[]): {
  pythonHours: number;
  totalHours: number;
  activeDays: number;
  dailyData: { date: string; hours: number; category: ActivityCategory }[];
} {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const weekActivities = activities.filter(a => {
    const date = new Date(a.date);
    return date >= weekAgo && date <= now;
  });

  const pythonHours = weekActivities
    .filter(a => a.category === 'Python')
    .reduce((sum, a) => sum + a.duration / 60, 0);

  const totalHours = weekActivities.reduce((sum, a) => sum + a.duration / 60, 0);

  const activeDays = new Set(weekActivities.map(a => a.date.split('T')[0])).size;

  const dailyData = weekActivities.map(a => ({
    date: a.date.split('T')[0],
    hours: a.duration / 60,
    category: a.category,
  }));

  return {
    pythonHours: Math.round(pythonHours * 10) / 10,
    totalHours: Math.round(totalHours * 10) / 10,
    activeDays,
    dailyData,
  };
}

export function getProductivityLevel(minutes: number, category: ActivityCategory): string {
  if (category === 'Python' || category === 'Reading') {
    if (minutes >= 60) return 'excellent';
    if (minutes >= 20) return 'good';
    if (minutes >= 10) return 'normal';
    return 'low';
  }
  
  if (minutes >= 120) return 'excellent';
  if (minutes >= 60) return 'good';
  if (minutes >= 30) return 'normal';
  return 'low';
}

export function getProductivityLabel(minutes: number, category: ActivityCategory): string {
  const level = getProductivityLevel(minutes, category);
  
  const labels: Record<string, string> = {
    excellent: '🔥 Отличный результат!',
    good: '👍 Хороший результат',
    normal: '😐 Нормально',
    low: '😴 Мало времени',
  };
  
  return labels[level] || labels.normal;
}
