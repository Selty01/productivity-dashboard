'use client';

import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';

interface StreakSectionProps {
  streak: number;
  recordStreak: number;
}

const milestones = [7, 14, 30, 60, 90, 365];

export default function StreakSection({ streak, recordStreak }: StreakSectionProps) {
  const nextMilestone = milestones.find(m => m > streak) || milestones[milestones.length - 1];
  const milestoneIndex = milestones.indexOf(nextMilestone);
  const prevMilestone = milestoneIndex > 0 ? milestones[milestoneIndex - 1] : 0;
  const progress = ((streak - prevMilestone) / (nextMilestone - prevMilestone)) * 100;

  return (
    <Card gradient="orange" className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">🔥</span>
        <div>
          <h3 className="text-slate-400 text-sm uppercase tracking-wider">Стрик</h3>
          <p className="text-white text-2xl font-bold">
            {streak > 0 ? `${streak} ${streak === 1 ? 'день' : 'дней'} подряд — продолжай!` : 'Начни стрик сегодня!'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <span className="text-orange-400">🔥</span>
            <span>Текущий стрик</span>
          </div>
          <p className="text-white text-3xl font-bold">{streak} дн.</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <span className="text-yellow-400">🏆</span>
            <span>Рекорд</span>
          </div>
          <p className="text-white text-3xl font-bold">{recordStreak} дн.</p>
        </div>
      </div>

      <div className="bg-white/5 rounded-xl p-4 border border-white/10">
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>До milestones {nextMilestone} дней</span>
          <span>{streak} / {nextMilestone} дней · {Math.round(progress)}%</span>
        </div>
        <ProgressBar value={streak} max={nextMilestone} color="orange" size="md" />
      </div>
    </Card>
  );
}
