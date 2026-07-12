'use client';

import { useState } from 'react';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', icon: '🏠', label: 'Главная' },
  { id: 'activities', icon: '📋', label: 'Активности' },
  { id: 'tasks', icon: '📝', label: 'Незакрытые задачи' },
  { id: 'razbory', icon: '💹', label: 'Разборы' },
  { id: 'stats', icon: '📊', label: 'Статистика' },
  { id: 'settings', icon: '⚙️', label: 'Настройки' },
];

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <div className="w-[240px] min-h-screen bg-[#020617] p-5 border-r border-[#1e293b]">
      <h2 className="text-[#38bdf8] text-lg font-semibold mb-8">⚡ Dashboard</h2>
      <nav className="space-y-2">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.id);
            }}
            className={`flex items-center gap-3 px-3 py-3 rounded-xl text-[#94a3b8] transition-all hover:bg-[#1e293b] hover:text-white ${
              activePage === item.id ? 'bg-[#1e293b] text-white' : ''
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-sm font-medium">{item.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
