'use client';

import { useState, useEffect, useCallback } from 'react';
import XPSection from '@/components/dashboard/XPSection';
import StreakSection from '@/components/dashboard/StreakSection';
import TodayResults from '@/components/dashboard/TodayResults';
import WeeklyGoals from '@/components/dashboard/WeeklyGoals';
import ActivityChart from '@/components/dashboard/ActivityChart';
import TimerWidget from '@/components/timer/TimerWidget';
import CategoryPicker from '@/components/ui/CategoryPicker';
import { GamificationData, Activity, ActivityCategory, categorizeActivity, saveCustomMapping } from '@/types';

export default function Home() {
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingActivity, setPendingActivity] = useState<Activity | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, activitiesRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/activities'),
      ]);

      if (!statsRes.ok || !activitiesRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const statsData = await statsRes.json();
      const activitiesData = await activitiesRes.json();

      setGamification(statsData.gamification);

      const processedActivities = activitiesData.map((a: Activity) => {
        if (a.category === 'Other') {
          const knownCategory = categorizeActivity(a.name);
          if (knownCategory && knownCategory !== 'Other') {
            return { ...a, category: knownCategory };
          }
        }
        return a;
      });

      setActivities(processedActivities);

      const uncategorized = processedActivities.find(
        (a: Activity) => a.category === 'Other' && !localStorage.getItem('category_mappings')
      );
      if (uncategorized) {
        setPendingActivity(uncategorized);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Ошибка загрузки данных. Проверьте настройки Notion API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCategorySelected = (category: ActivityCategory) => {
    if (pendingActivity) {
      saveCustomMapping(pendingActivity.name, category);
      setActivities(prev =>
        prev.map(a =>
          a.id === pendingActivity.id ? { ...a, category } : a
        )
      );
      setPendingActivity(null);
    }
  };

  const handleSkipCategory = () => {
    setPendingActivity(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Загрузка данных из Notion...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-white mb-2">Ошибка загрузки</h2>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-xl transition-colors"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                📊 Productivity Dashboard
              </h1>
              <p className="text-slate-400">
                Данные загружены из Notion • {activities.length} активностей
              </p>
            </div>
            <button
              onClick={fetchData}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-colors flex items-center gap-2"
            >
              <span>🔄</span>
              <span>Обновить</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {gamification && <XPSection data={gamification} />}
            {gamification && (
              <StreakSection
                streak={gamification.streak}
                recordStreak={gamification.recordStreak}
              />
            )}
            <TodayResults activities={activities} />
            <ActivityChart activities={activities} />
          </div>

          <div className="space-y-6">
            <TimerWidget onActivityAdded={fetchData} />
            <WeeklyGoals activities={activities} />
          </div>
        </div>
      </div>

      {pendingActivity && (
        <CategoryPicker
          activityName={pendingActivity.name}
          onCategorySelected={handleCategorySelected}
          onSkip={handleSkipCategory}
        />
      )}
    </div>
  );
}
