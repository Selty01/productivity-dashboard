'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { CATEGORY_COLORS, CATEGORY_ICONS, categorizeActivity, getLocalDate, getLocalDateOffset, getDateFromISO } from '@/types';

interface UnifiedTask {
  id: string;
  name: string;
  date: string;
  category: string;
  duration?: number;
  completed: boolean;
  source: 'activity' | 'razbor';
  youtubeUrl?: string;
  razborType?: string;
}

export default function OpenTasks() {
  const [tasks, setTasks] = useState<UnifiedTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const [actRes, razRes] = await Promise.all([
        fetch('/api/activities?all=true'),
        fetch('/api/razbory'),
      ]);

      const actData = actRes.ok ? await actRes.json() : [];
      const razData = razRes.ok ? await razRes.json() : [];

      const activityTasks: UnifiedTask[] = actData
        .filter((a: { completed: boolean }) => !a.completed)
        .map((a: { id: string; name: string; date: string; duration: number; completed: boolean }) => ({
          id: a.id,
          name: a.name,
          date: a.date,
          category: categorizeActivity(a.name),
          duration: a.duration,
          completed: a.completed,
          source: 'activity' as const,
        }));

      const razborTasks: UnifiedTask[] = razData
        .filter((r: { completed: boolean }) => !r.completed)
        .map((r: { id: string; name: string; date: string; completed: boolean; youtubeUrl?: string; type?: string }) => ({
          id: r.id,
          name: r.name,
          date: r.date,
          category: r.type || 'Разбор',
          completed: r.completed,
          source: 'razbor' as const,
          youtubeUrl: r.youtubeUrl,
          razborType: r.type,
        }));

      setTasks([...activityTasks, ...razborTasks]);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleComplete = async (task: UnifiedTask) => {
    setCompleting(task.id);
    try {
      const endpoint = task.source === 'razbor'
        ? `/api/razbory/${task.id}/complete`
        : `/api/activities/${task.id}/complete`;
      const res = await fetch(endpoint, { method: 'PATCH' });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== task.id));
      }
    } catch (err) {
      console.error('Failed to complete:', err);
    } finally {
      setCompleting(null);
    }
  };

  const handleDelete = async (task: UnifiedTask) => {
    if (!confirm(`Удалить "${task.name}"?`)) return;
    setDeleting(task.id);
    try {
      const endpoint = task.source === 'razbor'
        ? `/api/razbory/${task.id}`
        : `/api/activities/${task.id}`;
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== task.id));
      }
    } catch (err) {
      console.error('Failed to delete:', err);
    } finally {
      setDeleting(null);
    }
  };

  const groupedByDate = useMemo(() => {
    const groups: Record<string, UnifiedTask[]> = {};
    tasks.forEach(t => {
      const date = getDateFromISO(t.date);
      if (!groups[date]) groups[date] = [];
      groups[date].push(t);
    });
    return groups;
  }, [tasks]);

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const today = getLocalDate();
  const yesterday = getLocalDateOffset(-1);

  const overdue = useMemo(() => {
    return tasks.filter(t => getDateFromISO(t.date) < today);
  }, [tasks, today]);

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
          {tasks.length} невыполненных · {overdue.length} просроченных
        </p>
      </div>

      {overdue.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6">
          <p className="text-red-400 text-sm font-medium">
            ⚠ {overdue.length} задач просрочено (до {today})
          </p>
        </div>
      )}

      {tasks.length === 0 ? (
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
                  {groupedByDate[date].map(task => {
                    const isRazbor = task.source === 'razbor';
                    const categoryColor = isRazbor
                      ? '#8b5cf6'
                      : CATEGORY_COLORS[task.category as keyof typeof CATEGORY_COLORS] || '#6b7280';
                    const categoryIcon = isRazbor
                      ? '💹'
                      : CATEGORY_ICONS[task.category as keyof typeof CATEGORY_ICONS] || '📌';

                    return (
                      <div
                        key={task.id}
                        className={`flex items-center gap-3 bg-[#020617] rounded-xl p-4 border transition-all ${
                          isOverdue
                            ? 'border-red-500/20 hover:border-red-500/40'
                            : 'border-[#1e293b] hover:border-[#38bdf8]/30'
                        }`}
                      >
                        <span className="text-lg w-8 text-center">{categoryIcon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-white text-sm font-medium truncate">{task.name}</p>
                            {isRazbor && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
                                Разбор
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className="text-xs px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: categoryColor + '20',
                                color: categoryColor,
                              }}
                            >
                              {isRazbor ? (task.razborType || 'Разбор') : task.category}
                            </span>
                            {task.duration && (
                              <span className="text-[#64748b] text-xs">
                                {(task.duration / 60).toFixed(1)}ч
                              </span>
                            )}
                            {task.youtubeUrl && (
                              <a
                                href={task.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#64748b] text-xs hover:text-red-400 transition-colors"
                              >
                                🎬 YT
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleComplete(task)}
                            disabled={completing === task.id}
                            className="bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 border border-green-500/20"
                          >
                            {completing === task.id ? (
                              <div className="w-3 h-3 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                            ) : (
                              '✓ Выполнить'
                            )}
                          </button>
                          {!isRazbor && (
                            <button
                              onClick={() => handleDelete(task)}
                              disabled={deleting === task.id}
                              className="text-[#64748b] hover:text-red-400 transition-colors p-1 disabled:opacity-40"
                              title="Удалить"
                            >
                              {deleting === task.id ? (
                                <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
