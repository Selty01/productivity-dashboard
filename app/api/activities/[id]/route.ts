import { NextRequest, NextResponse } from 'next/server';
import { deleteActivity } from '@/lib/notion';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const success = await deleteActivity(id);
  return NextResponse.json({ success });
}
