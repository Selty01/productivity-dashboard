'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '@/components/ui/Card';
import { Activity, CATEGORY_COLORS, CATEGORY_ICONS, categorizeActivity, loadCustomMappings } from '@/types';

export default function OpenTasks() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/activities?all=true');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const processed = data.map((a: Activity) => ({
        ...a,
        category: categorizeActivity(a.name),
      }));
      setActivities(processed.filter((a: Activity) => !a.completed));
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleComplete = async (activity: Activity) => {
    setCompleting(activity.id);
    try {
      const res = await fetch(`/api/activities/${activity.id}/complete`, { method: 'PATCH' });
      if (res.ok) {
        setActivities(prev => prev.filter(a => a.id !== activity.id));
      }
    } catch (err) {
      console.error('Failed to complete:', err);
    } finally {
      setCompleting(null);
    }
  };

  const handleDelete = async (activity: Activity) => {
    if (!confirm(`Удалить "${activity.name}"?`)) return;
    setDeleting(activity.id);
    try {
      const res = await fetch(`/api/activities/${activity.id}`, { method: 'DELETE' });
      if (res.ok) {
        setActivities(prev => prev.filter(a => a.id !== activity.id));
      }
    } catch (err) {
      console.error('Failed to delete:', err);
    } finally {
      setDeleting(null);
    }
  };

  const groupedByDate = useMemo(() => {
    const groups: Record<string, Activity[]> = {};
    activities.forEach(a => {
      const date = a.date.split('T')[0];
      if (!groups[date]) groups[date] = [];
      groups[date].push(a);
    });
    return groups;
  }, [activities]);

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const overdue = useMemo(() => {
    return activities.filter(a => a.date.split('T')[0] < today);
  }, [activities, today]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-[#38bdf8]/30 border-t-[#38bdf8] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Незакрытые задачи</h1>
        <p className="text-[#64748b] text-sm mt-1">
          {activities.length} невыполненных · {overdue.length} просроченных
        </p>
      </div>

      {overdue.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6">
          <p className="text-red-400 text-sm font-medium">
            ⚠ {overdue.length} задач просрочено (до {today})
          </p>
        </div>
      )}

      {activities.length === 0 ? (
        <div className="text-center py-20 text-[#64748b]">
          <p className="text-4xl mb-4">✅</p>
          <p className="text-lg">Все задачи выполнены!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map(date => {
            const dateObj = new Date(date + 'T00:00:00');
            let label = dateObj.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
            if (date === today) label = 'Сегодня — ' + label;
            else if (date === yesterday) label = 'Вчера — ' + label;
            else if (date < today) label = '⏰ ' + label;

            const isOverdue = date < today;

            return (
              <div key={date}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className={`font-medium capitalize ${isOverdue ? 'text-red-400' : 'text-white'}`}>
                    {label}
                  </h4>
                  <span className="text-[#64748b] text-xs">
                    {groupedByDate[date].length} задач
                  </span>
                </div>
                <div className="space-y-2">
                  {groupedByDate[date].map(activity => (
                    <div
                      key={activity.id}
                      className={`flex items-center gap-3 bg-[#020617] rounded-xl p-4 border transition-all ${
                        isOverdue
                          ? 'border-red-500/20 hover:border-red-500/40'
                          : 'border-[#1e293b] hover:border-[#38bdf8]/30'
                      }`}
                    >
                      <span className="text-lg w-8 text-center">
                        {CATEGORY_ICONS[activity.category]}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{activity.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: CATEGORY_COLORS[activity.category] + '20',
                              color: CATEGORY_COLORS[activity.category],
                            }}
                          >
                            {activity.category}
                          </span>
                          <span className="text-[#64748b] text-xs">
                            {(activity.duration / 60).toFixed(1)}ч
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleComplete(activity)}
                          disabled={completing === activity.id}
                          className="bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 border border-green-500/20"
                        >
                          {completing === activity.id ? (
                            <div className="w-3 h-3 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                          ) : (
                            '✓ Выполнить'
                          )}
                        </button>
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
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
