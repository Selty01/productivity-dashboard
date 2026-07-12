'use client';

import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import { Activity, CATEGORY_COLORS, CATEGORY_ICONS, ActivityCategory, getDateFromISO } from '@/types';

interface WeeklyGoalsProps {
  activities: Activity[];
}

export default function WeeklyGoals({ activities }: WeeklyGoalsProps) {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const weekActivities = activities.filter(a => {
    const date = new Date(a.date);
    return date >= weekAgo && date <= now && a.completed;
  });

  const productiveActivities = weekActivities.filter(a => a.category !== 'Other');
  const totalHours = productiveActivities.reduce((sum, a) => sum + a.duration / 60, 0);
  const activeDays = new Set(productiveActivities.map(a => getDateFromISO(a.date))).size;

  const categoryStats = weekActivities.reduce((acc, a) => {
    if (a.category !== 'Other') {
      acc[a.category] = (acc[a.category] || 0) + a.duration / 60;
    }
    return acc;
  }, {} as Record<string, number>);

  return (
    <Card gradient="default" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#94a3b8] text-sm uppercase tracking-wider">Цели на неделю</h3>
        <div className="bg-[#1e293b] rounded-full px-3 py-1">
          <span className="text-white text-sm">Прогресс за 7 дней</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[#0f172a] rounded-xl p-4 border border-[#1e293b] text-center">
          <p className="text-[#94a3b8] text-sm mb-1">Python</p>
          <p className="text-2xl font-bold" style={{ color: CATEGORY_COLORS.Python }}>
            {(categoryStats.Python || 0).toFixed(1)}
          </p>
          <p className="text-[#64748b] text-xs">часов</p>
        </div>
        <div className="bg-[#0f172a] rounded-xl p-4 border border-[#1e293b] text-center">
          <p className="text-[#94a3b8] text-sm mb-1">Всего</p>
          <p className="text-2xl font-bold text-white">{totalHours.toFixed(1)}</p>
          <p className="text-[#64748b] text-xs">часов</p>
        </div>
        <div className="bg-[#0f172a] rounded-xl p-4 border border-[#1e293b] text-center">
          <p className="text-[#94a3b8] text-sm mb-1">Активных дней</p>
          <p className="text-2xl font-bold text-white">{activeDays}</p>
          <p className="text-[#64748b] text-xs">из 7</p>
        </div>
      </div>

      <div className="space-y-3">
        {Object.entries(categoryStats)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([category, hours]) => (
            <div key={category} className="bg-[#0f172a] rounded-xl p-3 border border-[#1e293b]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span>{CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}</span>
                  <span className="text-white text-sm font-medium">{category}</span>
                </div>
                <span className="text-[#94a3b8] text-sm">
                  {hours.toFixed(1)}ч
                </span>
              </div>
              <ProgressBar
                value={hours}
                max={Math.max(...Object.values(categoryStats), 1)}
                color="green"
                size="sm"
                animated={false}
              />
            </div>
          ))}
      </div>
    </Card>
  );
}
