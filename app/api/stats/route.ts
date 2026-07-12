import { NextResponse } from 'next/server';
import { fetchActivities } from '@/lib/notion';
import { fetchRazbory } from '@/lib/razbory';
import { calculateGamificationData, calculateWeeklyStats } from '@/lib/gamification';
import { Activity } from '@/types';

export async function GET() {
  try {
    const [activities, razbory] = await Promise.all([
      fetchActivities(),
      fetchRazbory(),
    ]);

    const razboryAsActivities: Activity[] = razbory.map(r => ({
      id: r.id,
      name: r.name,
      date: r.date,
      endDate: r.endDate,
      category: 'Study' as const,
      duration: r.endDate
        ? Math.round((new Date(r.endDate).getTime() - new Date(r.date).getTime()) / 60000)
        : 60,
      status: r.completed ? 'Done' : 'Not started',
      completed: r.completed,
      source: 'razbor' as const,
      youtubeUrl: r.youtubeUrl,
      razborType: r.type,
    }));

    const allActivities = [...activities, ...razboryAsActivities];

    const gamification = calculateGamificationData(allActivities);
    const weeklyStats = calculateWeeklyStats(allActivities);

    return NextResponse.json({ gamification, weeklyStats });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
