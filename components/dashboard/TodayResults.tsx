'use client';

import Card from '@/components/ui/Card';
import { Activity, CATEGORY_COLORS, CATEGORY_ICONS } from '@/types';
import { getProductivityLabel } from '@/lib/gamification';

interface TodayResultsProps {
  activities: Activity[];
}

export default function TodayResults({ activities }: TodayResultsProps) {
  const today = new Date().toISOString().split('T')[0];
  const todayActivities = activities.filter(a => a.date.split('T')[0] === today && a.completed);

  const totalMinutes = todayActivities
    .filter(a => a.category !== 'Other')
    .reduce((sum, a) => sum + a.duration, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const categoryBreakdown = todayActivities.reduce((acc, a) => {
    if (a.category !== 'Other') {
      acc[a.category] = (acc[a.category] || 0) + a.duration;
    }
    return acc;
  }, {} as Record<string, number>);

  return (
    <Card gradient="default" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#94a3b8] text-sm uppercase tracking-wider">Сегодняшние результаты</h3>
        <div className="bg-[#1e293b] rounded-full px-3 py-1">
          <span className="text-white text-sm">Ежедневно</span>
        </div>
      </div>

      <div className="text-center mb-6">
        <p className="text-[#94a3b8] text-sm mb-1">Время активности</p>
        <p className="text-white text-5xl font-bold mb-2">{totalHours}ч</p>
        {todayActivities.length > 0 ? (
          <p className="text-[#94a3b8]">{getProductivityLabel(totalMinutes, 'Python')}</p>
        ) : (
          <p className="text-[#64748b]">Начни свой продуктивный день!</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {Object.entries(categoryBreakdown).map(([category, minutes]) => (
          <div key={category} className="bg-[#0f172a] rounded-xl p-4 border border-[#1e293b]">
            <div className="flex items-center gap-2 text-[#94a3b8] text-sm mb-1">
              <span>{CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}</span>
              <span>{category}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] }}>
              {(minutes / 60).toFixed(1)}ч
            </p>
            <p className="text-xs text-[#64748b] mt-1">
              {getProductivityLabel(minutes, category as keyof typeof CATEGORY_ICONS)}
            </p>
          </div>
        ))}
        {Object.keys(categoryBreakdown).length === 0 && (
          <div className="col-span-2 text-center text-[#64748b] py-8">
            Добавь первую активность через таймер 👇
          </div>
        )}
      </div>

      {todayActivities.length > 0 && (
        <div className="mt-6 space-y-2">
          <h4 className="text-[#94a3b8] text-sm uppercase tracking-wider mb-3">Активности сегодня</h4>
          {todayActivities.filter(a => a.category !== 'Other').map((activity) => (
            <div key={activity.id} className="flex items-center justify-between bg-[#0f172a] rounded-lg p-3 border border-[#1e293b]">
              <div className="flex items-center gap-3">
                <span className="text-lg">{CATEGORY_ICONS[activity.category]}</span>
                <div>
                  <p className="text-white text-sm font-medium">{activity.name}</p>
                  <p className="text-[#94a3b8] text-xs">{activity.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{(activity.duration / 60).toFixed(1)}ч</p>
                <p className={`text-xs ${activity.completed ? 'text-green-400' : 'text-[#94a3b8]'}`}>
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
