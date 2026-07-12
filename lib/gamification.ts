import { Activity, ActivityCategory, CATEGORY_MULTIPLIERS, GamificationData } from '@/types';

const TODAY = new Date().toISOString().split('T')[0];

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
  const todayActivities = activities.filter(a => a.date.split('T')[0] === TODAY && a.completed && a.category !== 'Other');
  
  if (todayActivities.length === 0) {
    return { streak: 0, recordStreak: 0, lastActivityDate: null };
  }

  return {
    streak: 1,
    recordStreak: 1,
    lastActivityDate: TODAY,
  };
}

export function calculateGamificationData(activities: Activity[]): GamificationData {
  const todayActivities = activities.filter(a => a.date.split('T')[0] === TODAY && a.completed);
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const yesterdayActivities = activities.filter(a => a.date.split('T')[0] === yesterday && a.completed);

  const hasToday = todayActivities.filter(a => a.category !== 'Other').length > 0;
  const hasYesterday = yesterdayActivities.filter(a => a.category !== 'Other').length > 0;

  let streak = 0;
  if (hasToday) {
    streak = 1;
    if (hasYesterday) {
      streak = 2;
    }
  }

  const { streak: streakResult, recordStreak, lastActivityDate } = calculateStreak(activities);

  const productiveActivities = todayActivities.filter(a => a.category !== 'Other');
  const totalXP = productiveActivities.reduce((sum, a) => sum + calculateXP(a.duration, a.category, streak), 0);
  const todayXP = totalXP;

  const { level, xpInLevel, xpForNextLevel } = calculateLevel(totalXP);

  return {
    totalXP,
    level,
    xpInLevel,
    xpForNextLevel,
    todayXP,
    streak: streakResult,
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
    return date >= weekAgo && date <= now && a.completed;
  });

  const pythonHours = weekActivities
    .filter(a => a.category === 'Python')
    .reduce((sum, a) => sum + a.duration / 60, 0);

  const totalHours = weekActivities
    .filter(a => a.category !== 'Other')
    .reduce((sum, a) => sum + a.duration / 60, 0);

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
