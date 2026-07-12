import { NextResponse } from 'next/server';

const NOTION_API_KEY = process.env.NOTION_RAZBORY_API_KEY || process.env.NOTION_API_KEY || '';
const NOTION_API_VERSION = '2022-06-28';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!NOTION_API_KEY) {
      return NextResponse.json({ error: 'Notion API not configured' }, { status: 500 });
    }

    const response = await fetch(
      `https://api.notion.com/v1/pages/${id}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${NOTION_API_KEY}`,
          'Notion-Version': NOTION_API_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ archived: true }),
      }
    );

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete razbor' }, { status: 500 });
  }
}
