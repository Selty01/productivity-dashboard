'use client';

import { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import Card from '@/components/ui/Card';
import { Activity, CATEGORY_COLORS, CATEGORY_ICONS, categorizeActivity, loadCustomMappings, getLocalDate, getLocalDateOffset, getDateFromISO } from '@/types';

const HOUR_LABELS = Array.from({ length: 16 }, (_, i) => String(i + 6));

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={2}
          fill={`url(#spark-${color.replace('#', '')})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#020617] border border-[#1e293b] rounded-lg px-3 py-2 shadow-xl">
      <p className="text-[#94a3b8] text-xs">{label}:00</p>
      <p className="text-white text-sm font-semibold">{payload[0].value.toFixed(1)}ч</p>
    </div>
  );
}

export default function StatsPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [actRes, razRes] = await Promise.all([
          fetch('/api/activities?all=true'),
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
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = getLocalDate();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const todayActivities = useMemo(
    () => activities.filter(a => getDateFromISO(a.date) === today && a.completed && a.category !== 'Other'),
    [activities, today]
  );

  const weekActivities = useMemo(
    () => activities.filter(a => {
      const d = new Date(a.date);
      return d >= weekAgo && d <= now && a.completed && a.category !== 'Other';
    }),
    [activities, weekAgo, now]
  );

  const todayHours = todayActivities.reduce((s, a) => s + a.duration, 0) / 60;
  const weekHours = weekActivities.reduce((s, a) => s + a.duration, 0) / 60;
  const activeDays = new Set(weekActivities.map(a => getDateFromISO(a.date))).size;
  const avgDaily = activeDays > 0 ? weekHours / activeDays : 0;

  const todaySparkline = useMemo(() => {
    const byDay: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = getLocalDate(d);
      const hrs = activities
        .filter(a => getDateFromISO(a.date) === dateStr && a.completed && a.category !== 'Other')
        .reduce((s, a) => s + a.duration, 0) / 60;
      byDay.push(Math.round(hrs * 10) / 10);
    }
    return byDay;
  }, [activities, now]);

  const weekSparkline = useMemo(() => {
    const byDay: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = getLocalDate(d);
      const hrs = activities
        .filter(a => getDateFromISO(a.date) === dateStr && a.completed && a.category !== 'Other')
        .reduce((s, a) => s + a.duration, 0) / 60;
      byDay.push(Math.round(hrs * 10) / 10);
    }
    return byDay;
  }, [activities, now]);

  const avgSparkline = useMemo(() => {
    const byDay: number[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = getLocalDate(d);
      const hrs = activities
        .filter(a => getDateFromISO(a.date) === dateStr && a.completed && a.category !== 'Other')
        .reduce((s, a) => s + a.duration, 0) / 60;
      byDay.push(Math.round(hrs * 10) / 10);
    }
    return byDay;
  }, [activities, now]);

  const hourlyData = useMemo(() => {
    return HOUR_LABELS.map(hour => {
      const h = parseInt(hour);
      const mins = todayActivities
        .filter(a => {
          const start = new Date(a.date);
          return start.getHours() === h;
        })
        .reduce((s, a) => s + a.duration, 0);
      return { hour, hours: Math.round((mins / 60) * 10) / 10 };
    });
  }, [todayActivities]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    weekActivities.forEach(a => {
      map[a.category] = (map[a.category] || 0) + a.duration / 60;
    });
    return Object.entries(map)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, hrs]) => ({
        category: cat,
        hours: Math.round(hrs * 10) / 10,
        color: CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS] || '#6b7280',
        icon: CATEGORY_ICONS[cat as keyof typeof CATEGORY_ICONS] || '📌',
      }));
  }, [weekActivities]);

  const maxHourly = Math.max(...hourlyData.map(d => d.hours), 1);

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
        <h1 className="text-2xl font-semibold">Статистика</h1>
        <p className="text-[#64748b] text-sm mt-1">Анализ продуктивности</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8]/30 hover:-translate-y-1 transition-all">
          <p className="text-[#64748b] text-xs uppercase tracking-wider">Сегодня</p>
          <p className="text-white text-3xl font-bold mt-2">{todayHours.toFixed(1)}ч</p>
          <MiniSparkline data={todaySparkline} color="#38bdf8" />
        </div>

        <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8]/30 hover:-translate-y-1 transition-all">
          <p className="text-[#64748b] text-xs uppercase tracking-wider">Эта неделя</p>
          <p className="text-white text-3xl font-bold mt-2">{weekHours.toFixed(1)}ч</p>
          <MiniSparkline data={weekSparkline} color="#8b5cf6" />
        </div>

        <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8]/30 hover:-translate-y-1 transition-all">
          <p className="text-[#64748b] text-xs uppercase tracking-wider">В среднем в день</p>
          <p className="text-white text-3xl font-bold mt-2">{avgDaily.toFixed(1)}ч</p>
          <MiniSparkline data={avgSparkline} color="#22c55e" />
        </div>
      </div>

      <div className="bg-[#020617] p-6 rounded-2xl border border-[#1e293b]">
        <p className="text-[#64748b] text-xs uppercase tracking-wider mb-4">Активность по часам (сегодня)</p>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="mainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="hour"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={v => `${v}ч`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="#38bdf8"
              strokeWidth={2}
              fill="url(#mainGradient)"
              dot={false}
              activeDot={{ r: 5, fill: '#38bdf8', stroke: '#020617', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {categoryBreakdown.length > 0 && (
        <div className="bg-[#020617] p-6 rounded-2xl border border-[#1e293b]">
          <p className="text-[#64748b] text-xs uppercase tracking-wider mb-4">По категориям (неделя)</p>
          <div className="space-y-3">
            {categoryBreakdown.map(({ category, hours, color, icon }) => (
              <div key={category} className="flex items-center gap-3">
                <span className="text-lg w-8 text-center">{icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white text-sm">{category}</span>
                    <span className="text-[#94a3b8] text-sm">{hours}ч</span>
                  </div>
                  <div className="w-full bg-[#0f172a] rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${(hours / Math.max(...categoryBreakdown.map(c => c.hours), 1)) * 100}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
