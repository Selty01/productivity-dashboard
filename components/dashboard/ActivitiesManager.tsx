'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/ui/Card';
import { Activity, ActivityCategory, CATEGORY_COLORS, CATEGORY_ICONS, saveCustomMapping, loadCustomMappings, categorizeActivity, getLocalDate, getLocalDateOffset, getDateFromISO } from '@/types';

const ALL_CATEGORIES: ActivityCategory[] = ['Python', 'Trading', 'Training', 'Sports', 'Reading', 'Study', 'Other'];

interface ActivitiesManagerProps {
  onRefresh?: () => void;
}

export default function ActivitiesManager({ onRefresh }: ActivitiesManagerProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<ActivityCategory | 'all'>('all');
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const [actRes, razRes] = await Promise.all([
        fetch('/api/activities'),
        fetch('/api/razbory'),
      ]);

      const actData = actRes.ok ? await actRes.json() : [];
      const razData = razRes.ok ? await razRes.json() : [];

      const processed: Activity[] = [
        ...actData.map((a: Activity) => ({
          ...a,
          category: categorizeActivity(a.name),
          source: 'activity' as const,
        })),
        ...razData.map((r: { id: string; name: string; date: string; endDate?: string; completed: boolean; youtubeUrl?: string; type?: string }) => ({
          id: r.id,
          name: r.name,
          date: r.date,
          endDate: r.endDate,
          category: categorizeActivity(r.name) || 'Study',
          duration: r.endDate
            ? Math.round((new Date(r.endDate).getTime() - new Date(r.date).getTime()) / 60000)
            : 60,
          status: r.completed ? 'Done' : 'Not started',
          completed: r.completed,
          source: 'razbor' as const,
          youtubeUrl: r.youtubeUrl,
          razborType: r.type,
        })),
      ];

      setActivities(processed);
    } catch (err) {
      console.error('Failed to load activities:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleCategoryChange = (activity: Activity, newCategory: ActivityCategory) => {
    saveCustomMapping(activity.name, newCategory);
    setActivities(prev =>
      prev.map(a => a.id === activity.id ? { ...a, category: newCategory } : a)
    );
    onRefresh?.();
  };

  const handleDelete = async (activity: Activity) => {
    if (!confirm(`Удалить "${activity.name}"?`)) return;
    setDeleting(activity.id);
    try {
      const endpoint = activity.source === 'razbor'
        ? `/api/razbory/${activity.id}`
        : `/api/activities/${activity.id}`;
      await fetch(endpoint, { method: 'DELETE' });
      setActivities(prev => prev.filter(a => a.id !== activity.id));
      onRefresh?.();
    } catch (err) {
      console.error('Failed to delete:', err);
    } finally {
      setDeleting(null);
    }
  };

  const filtered = activities.filter(a => {
    const d = getDateFromISO(a.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const weekAgoStr = `${weekAgo.getFullYear()}-${String(weekAgo.getMonth() + 1).padStart(2, '0')}-${String(weekAgo.getDate()).padStart(2, '0')}`;
    if (d < weekAgoStr) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory !== 'all' && a.category !== filterCategory) return false;
    return true;
  });

  const groupedByDate = filtered.reduce((acc, a) => {
    const date = getDateFromISO(a.date);
    if (!acc[date]) acc[date] = [];
    acc[date].push(a);
    return acc;
  }, {} as Record<string, Activity[]>);

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      <Card gradient="default" className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-[#94a3b8] text-sm uppercase tracking-wider">Управление активностями</h3>
          <button
            onClick={fetchActivities}
            className="bg-[#38bdf8] hover:bg-[#0ea5e9] text-black px-4 py-2 rounded-xl transition-colors font-semibold text-sm"
          >
            Обновить
          </button>
        </div>

        <div className="flex gap-3 mb-6">
          <input
            type="text"
            placeholder="Поиск..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-2 text-white placeholder-[#64748b] focus:border-[#38bdf8] focus:outline-none transition-colors"
          />
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value as ActivityCategory | 'all')}
            className="bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-2 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
          >
            <option value="all">Все категории</option>
            {ALL_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{CATEGORY_ICONS[cat]} {cat}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-4 border-[#38bdf8]/30 border-t-[#38bdf8] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-[#64748b] text-sm">Загрузка...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-[#64748b]">
            {activities.length === 0 ? 'Нет активностей' : 'Ничего не найдено'}
          </div>
        ) : (
          <div className="space-y-6">
            {sortedDates.map(date => {
              const dateObj = new Date(date + 'T00:00:00');
              const today = getLocalDate();
              const yesterday = getLocalDateOffset(-1);
              let label = dateObj.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
              if (date === today) label = 'Сегодня — ' + label;
              else if (date === yesterday) label = 'Вчера — ' + label;

              const dayMinutes = groupedByDate[date].reduce((s, a) => s + a.duration, 0);

              return (
                <div key={date}>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-white font-medium capitalize">{label}</h4>
                    <span className="text-[#64748b] text-xs">{(dayMinutes / 60).toFixed(1)}ч</span>
                  </div>
                  <div className="space-y-2">
                    {groupedByDate[date].map(activity => (
                      <div
                        key={activity.id}
                        className="flex items-center gap-3 bg-[#0f172a] rounded-xl p-3 border border-[#1e293b] hover:border-[#38bdf8]/30 transition-colors"
                      >
                        <span className="text-lg w-8 text-center">{CATEGORY_ICONS[activity.category]}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-white text-sm font-medium truncate">{activity.name}</p>
                            {activity.source === 'razbor' && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 shrink-0">Разбор</span>
                            )}
                          </div>
                          <p className="text-[#64748b] text-xs">{(activity.duration / 60).toFixed(1)}ч</p>
                        </div>
                        <select
                          value={activity.category}
                          onChange={e => handleCategoryChange(activity, e.target.value as ActivityCategory)}
                          className="bg-[#020617] border border-[#1e293b] rounded-lg px-3 py-1.5 text-sm text-white focus:border-[#38bdf8] focus:outline-none transition-colors cursor-pointer"
                          style={{ color: CATEGORY_COLORS[activity.category] }}
                        >
                          {ALL_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{CATEGORY_ICONS[cat]} {cat}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleDelete(activity)}
                          disabled={deleting === activity.id}
                          className="text-[#64748b] hover:text-red-400 transition-colors p-1 disabled:opacity-40"
                          title="Удалить"
                        >
                          {deleting === activity.id ? (
                            <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="mt-6 pt-4 border-t border-[#1e293b] text-center">
            <p className="text-[#64748b] text-xs">
              {filtered.length} активностей · {(filtered.reduce((s, a) => s + a.duration, 0) / 60).toFixed(1)}ч всего
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
