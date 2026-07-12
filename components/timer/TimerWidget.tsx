'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/ui/Card';
import GlowButton from '@/components/ui/GlowButton';
import { ActivityCategory, CATEGORY_ICONS, CATEGORY_COLORS } from '@/types';
import { getTimerState, setTimerState, clearTimerState } from '@/lib/cache';

interface TimerWidgetProps {
  onActivityAdded: () => void;
}

export default function TimerWidget({ onActivityAdded }: TimerWidgetProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [category, setCategory] = useState<ActivityCategory>('Python');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [name, setName] = useState('');

  useEffect(() => {
    const saved = getTimerState();
    if (saved?.isRunning && saved.startTime) {
      setIsRunning(true);
      setCategory(saved.category as ActivityCategory);
      setStartTime(saved.startTime);
      setElapsed(Math.floor((Date.now() - saved.startTime) / 1000));
    }
  }, []);

  useEffect(() => {
    if (!isRunning || !startTime) return;

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, startTime]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = useCallback(() => {
    const now = Date.now();
    setIsRunning(true);
    setStartTime(now);
    setElapsed(0);
    setTimerState({ isRunning: true, category, startTime: now });
  }, [category]);

  const handleStop = useCallback(async () => {
    if (!startTime) return;

    const durationMinutes = Math.round(elapsed / 60);
    if (durationMinutes < 1) {
      setIsRunning(false);
      setStartTime(null);
      setElapsed(0);
      clearTimerState();
      return;
    }

    try {
      await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || `${category} сессия`,
          category,
          duration: durationMinutes,
          date: new Date(startTime).toISOString(),
        }),
      });

      setIsRunning(false);
      setStartTime(null);
      setElapsed(0);
      setName('');
      clearTimerState();
      onActivityAdded();
    } catch (error) {
      console.error('Failed to save activity:', error);
    }
  }, [startTime, elapsed, category, name, onActivityAdded]);

  return (
    <Card gradient="default" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#94a3b8] text-sm uppercase tracking-wider">Таймер</h3>
        {isRunning && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-red-400 text-sm font-medium">Запущен</span>
          </div>
        )}
      </div>

      <div className="text-center mb-6">
        <p className="text-6xl font-mono font-bold text-white mb-2">
          {formatTime(elapsed)}
        </p>
        {isRunning && (
          <p className="text-[#94a3b8] text-sm">
            {CATEGORY_ICONS[category]} {category}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[#94a3b8] text-sm mb-2 block">Название</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например: Разработка API"
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-2.5 text-white placeholder-[#64748b] focus:outline-none focus:border-[#38bdf8]/50 transition-colors"
          />
        </div>

        <div>
          <label className="text-[#94a3b8] text-sm mb-2 block">Категория</label>
          <div className="grid grid-cols-6 gap-2">
            {(['Python', 'Trading', 'Training', 'Sports', 'Reading', 'Study'] as ActivityCategory[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`
                  p-2 rounded-xl border transition-all duration-200
                  ${category === cat
                    ? 'border-[#38bdf8]/50 bg-[#38bdf8]/20'
                    : 'border-[#1e293b] bg-[#0f172a] hover:bg-[#1e293b]'
                  }
                `}
              >
                <span className="text-lg">{CATEGORY_ICONS[cat]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          {!isRunning ? (
            <GlowButton onClick={handleStart} className="w-full">
              ▶ Старт
            </GlowButton>
          ) : (
            <GlowButton onClick={handleStop} variant="danger" className="w-full">
              ⏹ Стоп
            </GlowButton>
          )}
        </div>
      </div>
    </Card>
  );
}
