import { NextResponse } from 'next/server';
import { fetchActivities, createActivity } from '@/lib/notion';

export async function GET() {
  const activities = await fetchActivities();
  return NextResponse.json(activities);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, duration, date, status } = body;

    if (!name || !category || !duration) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const activity = await createActivity({
      name,
      category,
      duration,
      date: date || new Date().toISOString(),
      status: status || 'Done',
      completed: true,
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Failed to create activity' },
        { status: 500 }
      );
    }

    return NextResponse.json(activity);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
