'use client';

import { ReactNode, ButtonHTMLAttributes } from 'react';

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  glowing?: boolean;
}

const variants = {
  primary: 'bg-[#38bdf8] hover:bg-[#0ea5e9] text-black shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:shadow-[0_0_30px_rgba(56,189,248,0.6)]',
  secondary: 'bg-[#1e293b] hover:bg-[#334155] border border-[#334155] hover:border-[#475569] text-white',
  danger: 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export default function GlowButton({
  children,
  variant = 'primary',
  size = 'md',
  glowing = true,
  className = '',
  ...props
}: GlowButtonProps) {
  return (
    <button
      className={`
        rounded-xl font-semibold
        transition-all duration-300
        ${variants[variant]}
        ${sizes[size]}
        ${glowing ? '' : 'shadow-none hover:shadow-none'}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
