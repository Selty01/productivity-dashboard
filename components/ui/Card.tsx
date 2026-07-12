'use client';

import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  gradient?: 'purple' | 'blue' | 'orange' | 'green' | 'default';
}

const gradients = {
  purple: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30',
  blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
  orange: 'from-orange-500/20 to-red-500/20 border-orange-500/30',
  green: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
  default: 'from-white/5 to-white/5 border-white/10',
};

const glows = {
  purple: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.3)]',
  blue: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.3)]',
  orange: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.3)]',
  green: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.3)]',
  default: 'hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]',
};

export default function Card({ children, className = '', gradient = 'default' }: CardProps) {
  return (
    <div
      className={`
        relative rounded-2xl border bg-gradient-to-br backdrop-blur-sm
        ${gradients[gradient]}
        ${glows[gradient]}
        transition-all duration-300
        ${className}
      `}
    >
      {children}
    </div>
  );
}
