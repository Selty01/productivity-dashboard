import { NextResponse } from 'next/server';
import { fetchRazbory } from '@/lib/razbory';

export async function GET() {
  try {
    const razbory = await fetchRazbory();
    return NextResponse.json(razbory);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch razbory' },
      { status: 500 }
    );
  }
}
