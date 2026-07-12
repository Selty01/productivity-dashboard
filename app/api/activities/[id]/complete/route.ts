import { NextRequest, NextResponse } from 'next/server';
import { completeActivity } from '@/lib/notion';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const success = await completeActivity(id);
  return NextResponse.json({ success });
}
