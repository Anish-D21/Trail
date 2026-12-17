import React, { useState } from 'react';
import { Flame } from 'lucide-react';

const LEVEL_COLORS = [
  'bg-slate-100 border-slate-200/70 dark:bg-slate-800/80 dark:border-slate-700/70',
  'bg-emerald-200/80 border-emerald-300/70 dark:bg-emerald-900/70 dark:border-emerald-700/60',
  'bg-emerald-400/85 border-emerald-500/50 dark:bg-emerald-700/80 dark:border-emerald-500/50',
  'bg-emerald-500 border-emerald-600/50 dark:bg-emerald-600 dark:border-emerald-400/50',
  'bg-emerald-600 border-emerald-700/60 dark:bg-emerald-500 dark:border-emerald-300/60',
];

export function ActivityHeatmap({ days = [], streakCount = 0 }) {
  const [selected, setSelected] = useState(null);

  const totalCompleted30 = days.reduce((sum, d) => sum + (d.count || 0), 0);

  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            30-Day Activity Trail
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {totalCompleted30} checkpoint{totalCompleted30 === 1 ? '' : 's'} completed in the last 30 days
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
          <Flame className="w-3.5 h-3.5" />
          {streakCount}d streak
        </div>
      </div>

      {/* 30-day grid (6x5 on mobile, 10x3 on sm+) */}
      <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 sm:gap-2">
        {days.map((day) => {
          const colorClass = LEVEL_COLORS[day.level] || LEVEL_COLORS[0];
          const isSelected = selected?.date === day.date;
          return (
            <button
              type="button"
              key={day.date}
              onClick={() => setSelected(day)}
              onMouseEnter={() => setSelected(day)}
              onMouseLeave={() => setSelected(null)}
              className={`aspect-square rounded-lg border transition-transform hover:scale-110 focus:outline-none ${colorClass} ${
                isSelected ? 'ring-2 ring-slate-400 dark:ring-slate-300 scale-105' : ''
              }`}
              aria-label={`${day.label}: ${day.count} completed`}
              title={`${day.label}: ${day.count} completed`}
            />
          );
        })}
      </div>

      {/* Tap / Hover readout + legend */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-medium text-slate-600 dark:text-slate-300 min-h-[16px]">
          {selected
            ? `${selected.label}: ${selected.count} checkpoint${
                selected.count === 1 ? '' : 's'
              }`
            : 'Tap or hover a tile to inspect a day'}
        </span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {LEVEL_COLORS.map((cls, idx) => (
            <span
              key={idx}
              className={`w-3 h-3 rounded-[4px] border ${cls}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
