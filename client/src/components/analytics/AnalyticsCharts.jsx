import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { CATEGORY_STYLES } from '../../utils/constants';
import { useTheme } from '../../context/ThemeContext';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 shadow-elevated text-xs">
      <p className="font-bold text-slate-900 dark:text-slate-100 mb-1">
        {label || item.category}
      </p>
      {payload.map((entry, idx) => (
        <p
          key={idx}
          className="text-slate-600 dark:text-slate-300 flex items-center justify-between gap-4"
        >
          <span>{entry.name}:</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {entry.value}
          </span>
        </p>
      ))}
    </div>
  );
}

export function VelocityChart({ data = [] }) {
  const [chartType, setChartType] = useState('area');
  const { isDark } = useTheme();
  const hasAnyCompletions = data.some((d) => (d.completed || 0) > 0);

  const gridStroke = isDark ? '#1E293B' : '#F1F5F9';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="card-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Completion Velocity (14 Days)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Daily checkpoints completed over the past two weeks
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setChartType('area')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              chartType === 'area'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Area
          </button>
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              chartType === 'bar'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Bar
          </button>
        </div>
      </div>

      {!hasAnyCompletions ? (
        <div className="h-56 sm:h-64 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500 text-center px-4">
          Complete checkpoints to see your 14-day completion velocity
        </div>
      ) : (
        <div className="h-56 sm:h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={data} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="trailVelocityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={isDark ? 0.38 : 0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: tickColor }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: tickColor }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#trailVelocityGrad)"
                  activeDot={{
                    r: 5,
                    fill: '#10B981',
                    stroke: isDark ? '#0F172A' : '#FFFFFF',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            ) : (
              <BarChart data={data} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: tickColor }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: tickColor }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#6366F1"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function CategoryDonutChart({ data = [] }) {
  const nonEmpty = data.filter((d) => d.totalCheckpoints > 0);
  const totalTasks = nonEmpty.reduce((s, d) => s + d.totalCheckpoints, 0);

  return (
    <div className="card-surface p-4 sm:p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Category Breakdown
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Checkpoints distributed across your focus areas
        </p>
      </div>

      {nonEmpty.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          Add checkpoints to see category breakdown
        </div>
      ) : (
        <>
          <div className="h-52 w-full relative my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonEmpty}
                  dataKey="totalCheckpoints"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {nonEmpty.map((entry) => {
                    const color =
                      CATEGORY_STYLES[entry.category]?.color || '#64748B';
                    return <Cell key={entry.category} fill={color} stroke="none" />;
                  })}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {totalTasks}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Checkpoints
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {nonEmpty.map((item) => {
              const color = CATEGORY_STYLES[item.category]?.color || '#64748B';
              return (
                <div
                  key={item.category}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {item.category}
                    </span>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {item.completedCheckpoints}/{item.totalCheckpoints}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
