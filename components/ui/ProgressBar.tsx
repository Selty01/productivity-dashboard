'use client';

interface ProgressBarProps {
  value: number;
  max: number;
  color?: 'purple' | 'blue' | 'orange' | 'green' | 'yellow';
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const colorClasses = {
  purple: 'bg-gradient-to-r from-purple-500 to-indigo-500',
  blue: 'bg-gradient-to-r from-[#38bdf8] to-cyan-500',
  orange: 'bg-gradient-to-r from-orange-500 to-red-500',
  green: 'bg-gradient-to-r from-green-500 to-emerald-500',
  yellow: 'bg-gradient-to-r from-yellow-500 to-amber-500',
};

const glowClasses = {
  purple: 'shadow-[0_0_15px_rgba(139,92,246,0.5)]',
  blue: 'shadow-[0_0_15px_rgba(56,189,248,0.5)]',
  orange: 'shadow-[0_0_15px_rgba(249,115,22,0.5)]',
  green: 'shadow-[0_0_15px_rgba(34,197,94,0.5)]',
  yellow: 'shadow-[0_0_15px_rgba(234,179,8,0.5)]',
};

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export default function ProgressBar({
  value,
  max,
  color = 'blue',
  showLabel = false,
  size = 'md',
  animated = true,
}: ProgressBarProps) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-sm text-[#94a3b8] mb-1">
          <span>{Math.round(value)}</span>
          <span>{Math.round(max)}</span>
        </div>
      )}
      <div className={`w-full bg-[#1e293b] rounded-full ${sizeClasses[size]} overflow-hidden`}>
        <div
          className={`
            ${colorClasses[color]}
            ${glowClasses[color]}
            ${sizeClasses[size]}
            rounded-full
            transition-all duration-500 ease-out
            ${animated ? 'animate-pulse' : ''}
          `}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
