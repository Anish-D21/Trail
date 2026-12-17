import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  TrendingUp,
  Flame,
  Trophy,
  Plus,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { roadmapsApi, analyticsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RoadmapCard } from '../components/roadmaps/RoadmapCard';
import { ActivityHeatmap } from '../components/analytics/ActivityHeatmap';
import { DashboardSkeleton } from '../components/common/Skeletons';
import { formatDateTime } from '../utils/constants';

export function DashboardPage({ onOpenNewRoadmap, refreshTrigger }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [roadmaps, setRoadmaps] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [rmData, anData] = await Promise.all([
        roadmapsApi.list({ status: 'active' }),
        analyticsApi.summary(),
      ]);
      setRoadmaps(rmData.roadmaps || []);
      setAnalytics(anData);
    } catch (err) {
      addToast(err.message || 'Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshTrigger]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const kpis = analytics?.kpis || {};
  const firstName = (user?.name || 'Explorer').split(' ')[0];

  const statCards = [
    {
      label: 'Checkpoints Done',
      value: kpis.completedCheckpoints ?? 0,
      sub: `of ${kpis.totalCheckpoints ?? 0} total`,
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
      sub:
        kpis.streakCount > 0
          ? 'Active daily streak'
          : 'Complete 1 task to start',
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
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Keep stepping forward—every completed checkpoint brings your destination closer.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewRoadmap}
          className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 text-emerald-400 dark:text-emerald-200" />
          New Trail
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card, idx) => {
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
              <div className="mt-2.5 sm:mt-3 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {card.value}
              </div>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {card.sub}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Active Trails + Heatmap/Activity Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Active Trails
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap a trail to view its Start-to-Goal checkpoint path
              </p>
            </div>
            <Link
              to="/roadmaps"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {roadmaps.length === 0 ? (
            <div className="card-surface p-8 sm:p-10 text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No active trails yet
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Create a new goal trail to map your starting point, checkpoints, and final destination.
              </p>
              <button
                type="button"
                onClick={onOpenNewRoadmap}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors"
              >
                <Plus className="w-4 h-4 text-emerald-400 dark:text-emerald-200" />
                Create Your First Trail
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roadmaps.slice(0, 4).map((rm, idx) => (
                <RoadmapCard key={rm._id} roadmap={rm} index={idx} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Heatmap + Recent Wins */}
        <div className="space-y-5">
          <ActivityHeatmap
            days={analytics?.heatmap30Days || []}
            streakCount={kpis.streakCount || 0}
          />

          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Recent Milestones
              </h3>
              <Link
                to="/analytics"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
              >
                Analytics
              </Link>
            </div>

            {!analytics?.recentCompletions?.length ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                Completed checkpoints will appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.recentCompletions.slice(0, 5).map((item) => (
                  <Link
                    key={item.id}
                    to={`/roadmaps/${item.roadmapId}`}
                    className="flex items-start gap-2.5 group"
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Trophy className="w-3 h-3" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate transition-colors">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.roadmapTitle} · {formatDateTime(item.completedAt)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
