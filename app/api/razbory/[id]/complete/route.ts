import { NextRequest, NextResponse } from 'next/server';
import { completeRazbor } from '@/lib/razbory';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const success = await completeRazbor(id);
  return NextResponse.json({ success });
}
