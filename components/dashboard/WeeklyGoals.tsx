'use client';

import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import { Activity, CATEGORY_COLORS, CATEGORY_ICONS, ActivityCategory } from '@/types';

interface WeeklyGoalsProps {
  activities: Activity[];
}

export default function WeeklyGoals({ activities }: WeeklyGoalsProps) {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const weekActivities = activities.filter(a => {
    const date = new Date(a.date);
    return date >= weekAgo && date <= now;
  });

  const totalHours = weekActivities.reduce((sum, a) => sum + a.duration / 60, 0);
  const activeDays = new Set(weekActivities.map(a => a.date.split('T')[0])).size;

  const categoryStats = weekActivities.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + a.duration / 60;
    return acc;
  }, {} as Record<string, number>);

  return (
    <Card gradient="green" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-400 text-sm uppercase tracking-wider">Цели на неделю</h3>
        <div className="bg-white/10 rounded-full px-3 py-1">
          <span className="text-white text-sm">Прогресс за 7 дней</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
          <p className="text-slate-400 text-sm mb-1">Python</p>
          <p className="text-2xl font-bold" style={{ color: CATEGORY_COLORS.Python }}>
            {(categoryStats.Python || 0).toFixed(1)}
          </p>
          <p className="text-slate-500 text-xs">часов</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
          <p className="text-slate-400 text-sm mb-1">Всего</p>
          <p className="text-2xl font-bold text-white">{totalHours.toFixed(1)}</p>
          <p className="text-slate-500 text-xs">часов</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
          <p className="text-slate-400 text-sm mb-1">Активных дней</p>
          <p className="text-2xl font-bold text-white">{activeDays}</p>
          <p className="text-slate-500 text-xs">из 7</p>
        </div>
      </div>

      <div className="space-y-3">
        {Object.entries(categoryStats)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([category, hours]) => (
            <div key={category} className="bg-white/5 rounded-xl p-3 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span>{CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}</span>
                  <span className="text-white text-sm font-medium">{category}</span>
                </div>
                <span className="text-slate-400 text-sm">
                  {hours.toFixed(1)}ч
                </span>
              </div>
              <ProgressBar
                value={hours}
                max={Math.max(...Object.values(categoryStats))}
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
