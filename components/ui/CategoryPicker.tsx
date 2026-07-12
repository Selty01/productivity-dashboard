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
      console.log(`[PICKER] Saving: "${activityName}" → ${selected}`);
      saveCustomMapping(activityName, selected);
      const check = localStorage.getItem('category_mappings');
      console.log(`[PICKER] localStorage after save:`, check);
      onCategorySelected(selected);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#020617] rounded-2xl p-6 max-w-md w-full border border-[#1e293b] shadow-2xl">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">❓</div>
          <h3 className="text-white text-xl font-bold mb-2">Как категоризировать?</h3>
          <p className="text-[#94a3b8]">
            К активности <span className="text-white font-semibold">"{activityName}"</span> какую категорию отнести?
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {PRODUCTIVE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelected(cat)}
              className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                selected === cat
                  ? 'border-[#38bdf8]/40 bg-[#38bdf8]/10 scale-105'
                  : 'border-[#1e293b] bg-[#0f172a] hover:bg-[#1e293b]'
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
            className="flex-1 py-3 px-4 rounded-xl border border-[#1e293b] text-[#94a3b8] hover:bg-[#1e293b] transition-colors"
          >
            Пропустить (Other)
          </button>
          <button
            onClick={handleSave}
            disabled={!selected}
            className="flex-1 py-3 px-4 rounded-xl bg-[#38bdf8] text-black font-semibold hover:bg-[#0ea5e9] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Сохранить
          </button>
        </div>

        <p className="text-[#64748b] text-xs text-center mt-4">
          Выбор запомнится и больше не спросит
        </p>
      </div>
    </div>
  );
}
