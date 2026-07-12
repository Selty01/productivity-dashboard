import { Activity } from '@/types';

const NOTION_API_KEY = process.env.NOTION_RAZBORY_API_KEY || process.env.NOTION_API_KEY || '';
const NOTION_RAZBORY_DATABASE_ID = process.env.NOTION_RAZBORY_DATABASE_ID || '';
const NOTION_API_VERSION = '2022-06-28';

interface NotionRazbor {
  id: string;
  properties: {
    Name: { title: [{ plain_text: string }] };
    Date: { date: { start: string; end: string | null } | null };
    type: { select: { name: string } | null };
    YT: { rich_text: [{ plain_text: string }] };
    Выполнил: { checkbox: boolean };
  };
}

export interface Razbor {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  type: string;
  youtubeUrl: string;
  completed: boolean;
}

function parseRazbor(page: NotionRazbor): Razbor {
  const props = page.properties;
  const name = props.Name?.title?.[0]?.plain_text || '';
  const dateObj = props.Date?.date;
  const startDate = dateObj?.start || new Date().toISOString();
  const endDate = dateObj?.end || undefined;
  const type = props.type?.select?.name || '';
  const youtubeUrl = props.YT?.rich_text?.[0]?.plain_text?.trim() || '';
  const completed = props.Выполнил?.checkbox || false;

  return {
    id: page.id,
    name,
    date: startDate,
    endDate,
    type,
    youtubeUrl,
    completed,
  };
}

export async function fetchRazbory(): Promise<Razbor[]> {
  if (!NOTION_API_KEY || !NOTION_RAZBORY_DATABASE_ID) {
    console.log('Razbory Notion API not configured');
    return [];
  }

  try {
    const response = await fetch(
      `https://api.notion.com/v1/databases/${NOTION_RAZBORY_DATABASE_ID}/query`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NOTION_API_KEY}`,
          'Notion-Version': NOTION_API_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sorts: [{ property: 'Date', direction: 'descending' }],
          page_size: 100,
        }),
      }
    );

    if (!response.ok) {
      console.error('Notion Razbory API error:', response.status);
      return [];
    }

    const data = await response.json();
    return data.results.map(parseRazbor);
  } catch (error) {
    console.error('Failed to fetch razbory:', error);
    return [];
  }
}

export async function completeRazbor(pageId: string): Promise<boolean> {
  if (!NOTION_API_KEY) return false;

  try {
    const response = await fetch(
      `https://api.notion.com/v1/pages/${pageId}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${NOTION_API_KEY}`,
          'Notion-Version': NOTION_API_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          properties: {
            Выполнил: { checkbox: true },
          },
        }),
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Failed to complete razbor:', error);
    return false;
  }
}
