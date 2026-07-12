'use client';

import { useState } from 'react';
import { ActivityCategory, CATEGORY_COLORS, CATEGORY_ICONS, saveCustomMapping } from '@/types';

interface CategoryPickerProps {
  activityName: string;
  onCategorySelected: (category: ActivityCategory) => void;
  onSkip: () => void;
}

const PRODUCTIVE_CATEGORIES: ActivityCategory[] = ['Python', 'Trading', 'Training', 'Sports', 'Reading', 'Study'];

export default function CategoryPicker({ activityName, onCategorySelected, onSkip }: CategoryPickerProps) {
  const [selected, setSelected] = useState<ActivityCategory | null>(null);

  const handleSave = () => {
    if (selected) {
      saveCustomMapping(activityName, selected);
      onCategorySelected(selected);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a2e] rounded-2xl p-6 max-w-md w-full border border-white/10 shadow-2xl">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">❓</div>
          <h3 className="text-white text-xl font-bold mb-2">Как категоризировать?</h3>
          <p className="text-slate-400">
            К 활ности <span className="text-white font-semibold">"{activityName}"</span> какую категорию отнести?
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {PRODUCTIVE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelected(cat)}
              className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                selected === cat
                  ? 'border-white/40 bg-white/10 scale-105'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
              <span className="text-white text-sm font-medium">{cat}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 py-3 px-4 rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 transition-colors"
          >
            Пропустить (Other)
          </button>
          <button
            onClick={handleSave}
            disabled={!selected}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Сохранить
          </button>
        </div>

        <p className="text-slate-500 text-xs text-center mt-4">
          Выбор запомнится и больше не спросит
        </p>
      </div>
    </div>
  );
}
