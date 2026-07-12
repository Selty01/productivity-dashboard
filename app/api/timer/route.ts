import { NextResponse } from 'next/server';
import { createActivity } from '@/lib/notion';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, category, startTime, name } = body;

    if (action === 'stop' && startTime) {
      const elapsed = Date.now() - startTime;
      const durationMinutes = Math.round(elapsed / 60000);

      if (durationMinutes < 1) {
        return NextResponse.json(
          { error: 'Timer too short' },
          { status: 400 }
        );
      }

      const activity = await createActivity({
        name: name || `${category} сессия`,
        category,
        duration: durationMinutes,
        date: new Date(startTime).toISOString(),
        status: 'Done',
        completed: true,
      });

      return NextResponse.json({ activity, duration: durationMinutes });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
