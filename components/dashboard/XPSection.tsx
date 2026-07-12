'use client';

import Card from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import { GamificationData } from '@/types';

interface XPSectionProps {
  data: GamificationData;
}

export default function XPSection({ data }: XPSectionProps) {
  const { level, xpInLevel, xpForNextLevel, todayXP, totalXP } = data;

  return (
    <Card gradient="purple" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl font-bold shadow-[0_0_20px_rgba(251,191,36,0.4)]">
            {level}
          </div>
          <div>
            <h3 className="text-slate-400 text-sm uppercase tracking-wider">Уровень</h3>
            <p className="text-white text-2xl font-bold">{level}</p>
          </div>
        </div>
        <div className="bg-green-500/20 border border-green-500/30 rounded-full px-4 py-1.5">
          <span className="text-green-400 font-semibold">+{todayXP} XP сегодня</span>
        </div>
      </div>

      <ProgressBar value={xpInLevel} max={xpForNextLevel} color="purple" size="lg" />

      <div className="flex justify-between mt-3 text-sm">
        <span className="text-slate-400">
          {xpInLevel} / {xpForNextLevel} XP до уровня {level + 1}
        </span>
        <span className="text-slate-400">
          Всего: {totalXP.toLocaleString()} XP
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <span className="text-yellow-400">💰</span>
            <span>Всего XP</span>
          </div>
          <p className="text-white text-2xl font-bold">{totalXP.toLocaleString()}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <span className="text-green-400">🌱</span>
            <span>След. уровень</span>
          </div>
          <p className="text-white text-2xl font-bold">
            {level + 1} лвл · ещё {xpForNextLevel - xpInLevel} XP
          </p>
        </div>
      </div>

      <div className="mt-6 bg-white/5 rounded-xl p-4 border border-white/10">
        <h4 className="text-slate-400 text-sm mb-3">Система наград</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-400 mb-1">🐍 Python / 📖 Geek materials</p>
            <p className="text-white">20 мин = <span className="text-green-400">Хорошо</span></p>
            <p className="text-white">1 час = <span className="text-yellow-400">Отлично</span></p>
          </div>
          <div>
            <p className="text-slate-400 mb-1">Множители XP</p>
            <p className="text-white">Python: <span className="text-purple-400">x1.5</span></p>
            <p className="text-white">Стрик: <span className="text-orange-400">+10%/день</span></p>
          </div>
        </div>
      </div>
    </Card>
  );
}
