import { NextResponse } from 'next/server';
import { fetchActivities } from '@/lib/notion';
import { calculateGamificationData, calculateWeeklyStats } from '@/lib/gamification';

export async function GET() {
  const activities = await fetchActivities();

  const gamification = calculateGamificationData(activities);
  const weeklyStats = calculateWeeklyStats(activities);

  const today = new Date().toISOString().split('T')[0];
  const todayActivities = activities.filter(
    a => a.date.split('T')[0] === today
  );

  return NextResponse.json({
    gamification,
    weeklyStats,
    todayActivities,
  });
}
