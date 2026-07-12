import { NextResponse } from 'next/server';
import { fetchActivities } from '@/lib/notion';
import { calculateGamificationData, calculateWeeklyStats } from '@/lib/gamification';

export async function GET() {
  try {
    const activities = await fetchActivities();
    const today = new Date().toISOString().split('T')[0];
    const todayActivities = activities.filter(a => a.date.split('T')[0] === today);

    const gamification = calculateGamificationData(todayActivities);
    const weeklyStats = calculateWeeklyStats(todayActivities);

    return NextResponse.json({ gamification, weeklyStats });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
