'use client';

import Card from '@/components/ui/Card';
import { Activity, CATEGORY_COLORS, CATEGORY_ICONS } from '@/types';
import { getProductivityLabel } from '@/lib/gamification';

interface TodayResultsProps {
  activities: Activity[];
}

export default function TodayResults({ activities }: TodayResultsProps) {
  const today = new Date().toISOString().split('T')[0];
  const todayActivities = activities.filter(a => a.date.split('T')[0] === today);

  const totalMinutes = todayActivities.reduce((sum, a) => sum + a.duration, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const categoryBreakdown = todayActivities.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + a.duration;
    return acc;
  }, {} as Record<string, number>);

  return (
    <Card gradient="blue" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-400 text-sm uppercase tracking-wider">Сегодняшние результаты</h3>
        <div className="bg-white/10 rounded-full px-3 py-1">
          <span className="text-white text-sm">Ежедневно</span>
        </div>
      </div>

      <div className="text-center mb-6">
        <p className="text-slate-400 text-sm mb-1">Время активности</p>
        <p className="text-white text-5xl font-bold mb-2">{totalHours}ч</p>
        {todayActivities.length > 0 ? (
          <p className="text-slate-400">{getProductivityLabel(totalMinutes, 'Python')}</p>
        ) : (
          <p className="text-slate-500">Начни свой продуктивный день!</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {Object.entries(categoryBreakdown).map(([category, minutes]) => (
          <div key={category} className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <span>{CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}</span>
              <span>{category}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] }}>
              {(minutes / 60).toFixed(1)}ч
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {getProductivityLabel(minutes, category as keyof typeof CATEGORY_ICONS)}
            </p>
          </div>
        ))}
        {Object.keys(categoryBreakdown).length === 0 && (
          <div className="col-span-2 text-center text-slate-500 py-8">
            Добавь первую активность через таймер 👇
          </div>
        )}
      </div>

      {todayActivities.length > 0 && (
        <div className="mt-6 space-y-2">
          <h4 className="text-slate-400 text-sm uppercase tracking-wider mb-3">Активности сегодня</h4>
          {todayActivities.map((activity) => (
            <div key={activity.id} className="flex items-center justify-between bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-3">
                <span className="text-lg">{CATEGORY_ICONS[activity.category]}</span>
                <div>
                  <p className="text-white text-sm font-medium">{activity.name}</p>
                  <p className="text-slate-400 text-xs">{activity.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{(activity.duration / 60).toFixed(1)}ч</p>
                <p className={`text-xs ${activity.completed ? 'text-green-400' : 'text-slate-400'}`}>
                  {activity.completed ? '✓ Выполнено' : activity.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
