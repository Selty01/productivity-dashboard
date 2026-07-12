'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '@/components/ui/Card';

interface Razbor {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  type: string;
  youtubeUrl: string;
  completed: boolean;
}

const TYPE_COLORS: Record<string, string> = {
  'morning call': '#38bdf8',
  'monthly review': '#8b5cf6',
};

const TYPE_ICONS: Record<string, string> = {
  'morning call': '🌅',
  'monthly review': '📊',
};

export default function RazboryPage() {
  const [razbory, setRazbory] = useState<Razbor[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<string | null>(null);

  const fetchRazbory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/razbory');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setRazbory(data);
    } catch (err) {
      console.error('Failed to load razbory:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRazbory();
  }, [fetchRazbory]);

  const handleComplete = async (razbor: Razbor) => {
    setCompleting(razbor.id);
    try {
      const res = await fetch(`/api/razbory/${razbor.id}/complete`, { method: 'PATCH' });
      if (res.ok) {
        setRazbory(prev => prev.map(r => r.id === razbor.id ? { ...r, completed: true } : r));
      }
    } catch (err) {
      console.error('Failed to complete:', err);
    } finally {
      setCompleting(null);
    }
  };

  const groupedByDate = useMemo(() => {
    const groups: Record<string, Razbor[]> = {};
    razbory.forEach(r => {
      const date = r.date.split('T')[0];
      if (!groups[date]) groups[date] = [];
      groups[date].push(r);
    });
    return groups;
  }, [razbory]);

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const stats = useMemo(() => {
    const completed = razbory.filter(r => r.completed).length;
    const pending = razbory.length - completed;
    const byType: Record<string, number> = {};
    razbory.forEach(r => {
      byType[r.type] = (byType[r.type] || 0) + 1;
    });
    return { completed, pending, byType };
  }, [razbory]);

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
        <h1 className="text-2xl font-semibold">Разборы</h1>
        <p className="text-[#64748b] text-sm mt-1">Trader workspace · morning call & monthly review</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b]">
          <p className="text-[#64748b] text-xs uppercase tracking-wider">Всего</p>
          <p className="text-white text-3xl font-bold mt-2">{razbory.length}</p>
        </div>
        <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b]">
          <p className="text-[#64748b] text-xs uppercase tracking-wider">Выполнено</p>
          <p className="text-green-400 text-3xl font-bold mt-2">{stats.completed}</p>
        </div>
        <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b]">
          <p className="text-[#64748b] text-xs uppercase tracking-wider">Ожидает</p>
          <p className="text-yellow-400 text-3xl font-bold mt-2">{stats.pending}</p>
        </div>
      </div>

      {razbory.length === 0 ? (
        <div className="text-center py-20 text-[#64748b]">
          <p className="text-4xl mb-4">📭</p>
          <p>Нет разборов</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map(date => {
            const dateObj = new Date(date + 'T00:00:00');
            let label = dateObj.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
            if (date === today) label = 'Сегодня — ' + label;
            else if (date === yesterday) label = 'Вчера — ' + label;

            return (
              <div key={date}>
                <h4 className="text-white font-medium capitalize mb-3">{label}</h4>
                <div className="space-y-2">
                  {groupedByDate[date].map(razbor => {
                    const color = TYPE_COLORS[razbor.type] || '#6b7280';
                    const icon = TYPE_ICONS[razbor.type] || '📋';

                    return (
                      <div
                        key={razbor.id}
                        className={`flex items-center gap-3 bg-[#020617] rounded-xl p-4 border transition-all ${
                          razbor.completed
                            ? 'border-[#1e293b] opacity-60'
                            : 'border-[#1e293b] hover:border-[#38bdf8]/30'
                        }`}
                      >
                        <span className="text-lg w-8 text-center">{icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium ${razbor.completed ? 'text-[#64748b] line-through' : 'text-white'}`}>
                              {razbor.name}
                            </p>
                            <span
                              className="text-xs px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: color + '20', color }}
                            >
                              {razbor.type || 'без типа'}
                            </span>
                          </div>
                          {razbor.youtubeUrl && (
                            <a
                              href={razbor.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#94a3b8] text-xs hover:text-red-400 transition-colors mt-1 inline-flex items-center gap-1"
                            >
                              🎬 YouTube
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {razbor.completed ? (
                            <span className="text-green-400 text-xs">✓ Выполнено</span>
                          ) : (
                            <button
                              onClick={() => handleComplete(razbor)}
                              disabled={completing === razbor.id}
                              className="bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 border border-green-500/20"
                            >
                              {completing === razbor.id ? (
                                <div className="w-3 h-3 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                              ) : (
                                '✓ Выполнить'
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
