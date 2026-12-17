import React from 'react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex items-center justify-center shadow-sm ring-1 ring-slate-900/10 dark:ring-white/15`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
        >
          {/* Subtle winding milestone trail */}
          <path
            d="M8 24C8 19.5 23 19.5 23 14.5C23 10.5 11 10.5 11 7"
            stroke="#94A3B8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="2 3"
          />
          {/* Completed lower segment */}
          <path
            d="M8 24C8 19.5 23 19.5 23 14.5"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Start node */}
          <circle cx="8" cy="24" r="3" fill="#10B981" />
          {/* Mid checkpoint */}
          <circle cx="23" cy="14.5" r="2.6" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
          {/* Destination flag/star */}
          <circle cx="11" cy="7" r="3.2" fill="#818CF8" />
          <circle cx="11" cy="7" r="1.3" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight text-slate-900 dark:text-white`}>
          Trail
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
            Milestone Flow
          </span>
        )}
      </div>
    </div>
  );
}
