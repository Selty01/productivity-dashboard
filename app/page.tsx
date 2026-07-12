'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import XPSection from '@/components/dashboard/XPSection';
import StreakSection from '@/components/dashboard/StreakSection';
import TodayResults from '@/components/dashboard/TodayResults';
import WeeklyGoals from '@/components/dashboard/WeeklyGoals';
import ActivityChart from '@/components/dashboard/ActivityChart';
import TimerWidget from '@/components/timer/TimerWidget';
import CategoryPicker from '@/components/ui/CategoryPicker';
import ActivitiesManager from '@/components/dashboard/ActivitiesManager';
import StatsPage from '@/components/dashboard/StatsPage';
import OpenTasks from '@/components/dashboard/OpenTasks';
import RazboryPage from '@/components/dashboard/RazboryPage';
import { GamificationData, Activity, ActivityCategory, categorizeActivity, saveCustomMapping, loadCustomMappings } from '@/types';

export default function Home() {
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingActivity, setPendingActivity] = useState<Activity | null>(null);
  const [activePage, setActivePage] = useState('home');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, activitiesRes, razboryRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/activities'),
        fetch('/api/razbory'),
      ]);

      if (!statsRes.ok || !activitiesRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const statsData = await statsRes.json();
      const activitiesData = activitiesRes.ok ? await activitiesRes.json() : [];
      const razboryData = razboryRes.ok ? await razboryRes.json() : [];

      setGamification(statsData.gamification);

      const processedActivities: Activity[] = [
        ...activitiesData.map((a: Activity) => ({
          ...a,
          category: categorizeActivity(a.name),
          source: 'activity' as const,
        })),
        ...razboryData.map((r: { id: string; name: string; date: string; endDate?: string; completed: boolean; youtubeUrl?: string; type?: string }) => ({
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

      setActivities(processedActivities);

      const mappings = loadCustomMappings();
      const uncategorized = processedActivities.find(
        (a: Activity) => a.category === 'Other' && !(a.name.trim().toLowerCase() in mappings)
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
    if (pendingActivity) {
      saveCustomMapping(pendingActivity.name, 'Other');
    }
    setPendingActivity(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#38bdf8]/30 border-t-[#38bdf8] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#94a3b8]">Загрузка данных из Notion...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-white mb-2">Ошибка загрузки</h2>
          <p className="text-[#94a3b8] mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-[#38bdf8] hover:bg-[#0ea5e9] text-black px-6 py-2 rounded-xl transition-colors font-semibold"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#e2e8f0] flex">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <div className="flex-1 p-8">
        {activePage === 'home' && (
          <>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl font-semibold">Продуктивность</h1>
              <button
                onClick={fetchData}
                className="bg-[#38bdf8] hover:bg-[#0ea5e9] text-black px-4 py-2 rounded-xl transition-colors font-semibold text-sm"
              >
                + Обновить
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8] hover:-translate-y-1 transition-all">
                <h3 className="text-[#38bdf8] text-base font-semibold mb-2">📅 Сегодня</h3>
                <p className="text-[#94a3b8] text-sm">{activities.length} активностей</p>
              </div>

              <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8] hover:-translate-y-1 transition-all">
                <h3 className="text-[#38bdf8] text-base font-semibold mb-2">🔥 Стрик</h3>
                <p className="text-[#94a3b8] text-sm">{gamification?.streak || 0} дней подряд</p>
              </div>

              <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8] hover:-translate-y-1 transition-all">
                <h3 className="text-[#38bdf8] text-base font-semibold mb-2">📈 Уровень</h3>
                <p className="text-[#94a3b8] text-sm">Уровень {gamification?.level || 0}</p>
              </div>

              <div className="bg-[#020617] p-5 rounded-2xl border border-[#1e293b] hover:border-[#38bdf8] hover:-translate-y-1 transition-all">
                <h3 className="text-[#38bdf8] text-base font-semibold mb-2">⏱ XP</h3>
                <p className="text-[#94a3b8] text-sm">{gamification?.totalXP || 0} XP</p>
              </div>
            </div>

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
          </>
        )}

        {activePage === 'activities' && (
          <ActivitiesManager onRefresh={fetchData} />
        )}

        {activePage === 'tasks' && (
          <OpenTasks />
        )}

        {activePage === 'razbory' && (
          <RazboryPage />
        )}

        {activePage === 'stats' && (
          <StatsPage />
        )}

        {activePage === 'settings' && (
          <div className="text-center py-20 text-[#64748b]">
            <p className="text-4xl mb-4">⚙️</p>
            <p>Скоро будет</p>
          </div>
        )}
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
