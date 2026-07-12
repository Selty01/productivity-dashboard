'use client';

import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '@/components/ui/Card';
import { Activity, getLocalDate, getDateFromISO } from '@/types';

interface ActivityChartProps {
  activities: Activity[];
}

export default function ActivityChart({ activities }: ActivityChartProps) {
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return getLocalDate(date);
    });

    return last7Days.map(date => {
      const dayActivities = activities.filter(a => getDateFromISO(a.date) === date && a.completed && a.category !== 'Other');
      const totalMinutes = dayActivities.reduce((sum, a) => sum + a.duration, 0);

      return {
        date: new Date(date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
        hours: Math.round((totalMinutes / 60) * 10) / 10,
      };
    });
  }, [activities]);

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1e293b] border border-[#334155] rounded-lg p-3 shadow-xl">
          <p className="text-[#94a3b8] text-sm">{label}</p>
          <p className="text-white font-bold">{payload[0].value}ч</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card gradient="default" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#94a3b8] text-sm uppercase tracking-wider">Активность за неделю</h3>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}ч`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="#38bdf8"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorHours)"
              dot={{ fill: '#38bdf8', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
