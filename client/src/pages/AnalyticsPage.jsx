import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  TrendingUp,
  Flame,
  Trophy,
} from 'lucide-react';
import { analyticsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { ActivityHeatmap } from '../components/analytics/ActivityHeatmap';
import {
  VelocityChart,
  CategoryDonutChart,
} from '../components/analytics/AnalyticsCharts';
import { AnalyticsSkeleton } from '../components/common/Skeletons';
import { formatDateTime } from '../utils/constants';

export function AnalyticsPage({ refreshTrigger }) {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    try {
      const res = await analyticsApi.summary();
      setData(res);
    } catch (err) {
      addToast(err.message || 'Could not load analytics', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, refreshTrigger]);

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  const kpis = data?.kpis || {};
  const kpiCards = [
    {
      label: 'Checkpoints Done',
      value: kpis.completedCheckpoints ?? 0,
      sub: `out of ${kpis.totalCheckpoints ?? 0} total`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Completion Rate',
      value: `${kpis.overallCompletionRate ?? 0}%`,
      sub: `${kpis.activeRoadmapsCount ?? 0} active trail${
        kpis.activeRoadmapsCount === 1 ? '' : 's'
      }`,
      icon: TrendingUp,
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Current Streak',
      value: `${kpis.streakCount ?? 0}d`,
      sub: 'Consecutive active days',
      icon: Flame,
      iconBg: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Trails Completed',
      value: kpis.completedRoadmapsCount ?? 0,
      sub: `of ${kpis.totalRoadmapsCount ?? 0} total trails`,
      icon: Trophy,
      iconBg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Analytics & Insights
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Visualize your completion velocity, category balance, and daily consistency.
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="card-surface p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {card.label}
                </span>
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="mt-2.5 sm:mt-3 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </div>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {card.sub}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <VelocityChart data={data?.velocity14Days || []} />
        </div>
        <div>
          <CategoryDonutChart data={data?.categoryBreakdown || []} />
        </div>
      </div>

      {/* Heatmap + Recent Completion Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div>
          <ActivityHeatmap
            days={data?.heatmap30Days || []}
            streakCount={kpis.streakCount || 0}
          />
        </div>

        <div className="lg:col-span-2 card-surface p-4 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
            Recent Completion Log
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Latest completed checkpoints across your trails
          </p>

          {!data?.recentCompletions?.length ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No completed checkpoints recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.recentCompletions.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Trophy className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <Link
                        to={`/roadmaps/${item.roadmapId}`}
                        className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 truncate block"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.roadmapTitle} · {item.category}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0 pl-10 sm:pl-0">
                    {formatDateTime(item.completedAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
