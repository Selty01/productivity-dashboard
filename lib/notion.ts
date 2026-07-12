import { Activity, ActivityCategory, categorizeActivity } from '@/types';

const NOTION_API_KEY = process.env.NOTION_API_KEY || '';
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID || '';
const NOTION_API_VERSION = '2022-06-28';

interface NotionPage {
  id: string;
  properties: {
    Name: { title: [{ plain_text: string }] };
    Date: { date: { start: string; end: string | null } | null };
    Status: { status: { name: string } | null };
    Checkbox: { checkbox: boolean };
  };
}

function parseActivity(page: NotionPage): Activity {
  const props = page.properties;
  const name = props.Name?.title?.[0]?.plain_text || '';
  const dateObj = props.Date?.date;
  const startDate = dateObj?.start || new Date().toISOString();
  const endDate = dateObj?.end || undefined;
  const status = (props.Status?.status?.name as 'Not started' | 'In progress' | 'Done') || 'Not started';
  const completed = props.Checkbox?.checkbox || false;

  // Calculate duration from start/end times
  let durationMinutes = 0;
  if (dateObj?.start && dateObj?.end) {
    const start = new Date(dateObj.start);
    const end = new Date(dateObj.end);
    durationMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
  }

  // If no duration, estimate based on activity type
  if (durationMinutes <= 0) {
    const lower = name.toLowerCase();
    if (lower.includes('20 минут')) {
      durationMinutes = 20;
    } else if (lower.includes('подъем') || lower.includes('завтрак')) {
      durationMinutes = 60;
    } else if (lower.includes('отбой')) {
      durationMinutes = 60;
    } else if (lower.includes('geek')) {
      durationMinutes = 30;
    } else {
      durationMinutes = 60; // Default 1 hour
    }
  }

  return {
    id: page.id,
    name,
    date: startDate,
    endDate,
    category: categorizeActivity(name),
    duration: durationMinutes,
    status,
    completed,
  };
}

export async function fetchActivities(startDate?: string, endDate?: string): Promise<Activity[]> {
  if (!NOTION_API_KEY || !NOTION_DATABASE_ID) {
    console.log('Notion API not configured, returning empty array');
    return [];
  }

  const filter: Record<string, unknown>[] = [];

  if (startDate || endDate) {
    const dateFilter: Record<string, unknown> = {
      property: 'Date',
      date: {},
    };
    if (startDate) {
      (dateFilter.date as Record<string, string>).on_or_after = startDate;
    }
    if (endDate) {
      (dateFilter.date as Record<string, string>).on_or_before = endDate;
    }
    filter.push(dateFilter);
  }

  try {
    const response = await fetch(
      `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NOTION_API_KEY}`,
          'Notion-Version': NOTION_API_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filter: filter.length > 0 ? { and: filter } : undefined,
          sorts: [{ property: 'Date', direction: 'descending' }],
          page_size: 100,
        }),
      }
    );

    if (!response.ok) {
      console.error('Notion API error:', response.status);
      return [];
    }

    const data = await response.json();
    return data.results.map(parseActivity);
  } catch (error) {
    console.error('Failed to fetch activities:', error);
    return [];
  }
}

export async function createActivity(activity: Omit<Activity, 'id'>): Promise<Activity | null> {
  if (!NOTION_API_KEY || !NOTION_DATABASE_ID) {
    return null;
  }

  try {
    const response = await fetch(
      `https://api.notion.com/v1/pages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NOTION_API_KEY}`,
          'Notion-Version': NOTION_API_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          parent: { database_id: NOTION_DATABASE_ID },
          properties: {
            Name: {
              title: [{ text: { content: activity.name } }],
            },
            Date: {
              date: {
                start: activity.date,
                end: activity.endDate || undefined,
              },
            },
            Status: {
              select: { name: activity.status },
            },
            Checkbox: {
              checkbox: activity.completed,
            },
          },
        }),
      }
    );

    if (!response.ok) {
      console.error('Notion API error:', response.status);
      return null;
    }

    const data = await response.json();
    return {
      id: data.id,
      ...activity,
    };
  } catch (error) {
    console.error('Failed to create activity:', error);
    return null;
  }
}

export async function deleteActivity(pageId: string): Promise<boolean> {
  if (!NOTION_API_KEY) {
    return false;
  }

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
        body: JSON.stringify({ archived: true }),
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Failed to delete activity:', error);
    return false;
  }
}

export async function completeActivity(pageId: string): Promise<boolean> {
  if (!NOTION_API_KEY) {
    return false;
  }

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
            Checkbox: { checkbox: true },
            Status: { status: { name: 'Done' } },
          },
        }),
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Failed to complete activity:', error);
    return false;
  }
}
