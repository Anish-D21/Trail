import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Compass, History, CheckCircle2 } from 'lucide-react';
import { roadmapsApi, analyticsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { RoadmapCard } from '../components/roadmaps/RoadmapCard';
import { SkeletonBox } from '../components/common/Skeletons';
import {
  ROADMAP_CATEGORIES,
  CATEGORY_STYLES,
  formatDateTime,
} from '../utils/constants';

export function RoadmapsPage({
  defaultStatus = 'active',
  mode = 'roadmaps', // 'roadmaps' | 'history'
  onOpenNewRoadmap,
  refreshTrigger,
}) {
  const { addToast } = useToast();
  const [statusFilter, setStatusFilter] = useState(defaultStatus);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [roadmaps, setRoadmaps] = useState([]);
  const [recentCompletions, setRecentCompletions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStatusFilter(defaultStatus);
  }, [defaultStatus]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const [rmRes, anRes] = await Promise.all([
        roadmapsApi.list({
          status: statusFilter,
          category: categoryFilter,
          search: search.trim(),
        }),
        mode === 'history' ? analyticsApi.summary() : Promise.resolve(null),
      ]);
      setRoadmaps(rmRes.roadmaps || []);
      if (anRes) {
        setRecentCompletions(anRes.recentCompletions || []);
      }
    } catch (err) {
      addToast(err.message || 'Could not load roadmaps', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search, mode, addToast]);

  useEffect(() => {
    const timer = setTimeout(fetchList, 160);
    return () => clearTimeout(timer);
  }, [fetchList, refreshTrigger]);

  const isHistory = mode === 'history';
  const searchLower = search.trim().toLowerCase();
  const filteredCompletions = recentCompletions.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) {
      return false;
    }
    if (searchLower) {
      const inTitle = (item.title || '').toLowerCase().includes(searchLower);
      const inRoadmap = (item.roadmapTitle || '').toLowerCase().includes(searchLower);
      return inTitle || inRoadmap;
    }
    return true;
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isHistory ? 'Completed History' : 'Roadmaps & Trails'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {isHistory
              ? 'Review finished trails and your chronological checkpoint completion log.'
              : 'Search, filter, and manage all your milestone journeys.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewRoadmap}
          className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-sm font-semibold shadow-sm transition-all"
        >
          <Plus className="w-4 h-4 text-emerald-400 dark:text-emerald-200" />
          New Trail
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="card-surface p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {!isHistory && (
            <div className="grid grid-cols-4 sm:inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-full md:w-auto">
              {[
                { key: 'active', label: 'Active' },
                { key: 'completed', label: 'Done' },
                { key: 'archived', label: 'Archived' },
                { key: 'all', label: 'All' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-center ${
                    statusFilter === tab.key
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Search Input */}
          <div className="relative flex-1 md:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trails or checkpoints..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              categoryFilter === 'all'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            All Categories
          </button>
          {ROADMAP_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Roadmaps Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card-surface p-5 space-y-4">
              <SkeletonBox className="h-5 w-20" />
              <SkeletonBox className="h-6 w-3/4" />
              <SkeletonBox className="h-4 w-full" />
              <SkeletonBox className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : roadmaps.length === 0 ? (
        <div className="card-surface p-8 sm:p-12 text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mb-3">
            {isHistory ? <History className="w-6 h-6" /> : <Compass className="w-6 h-6" />}
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {isHistory ? 'No completed trails yet' : 'No matching trails found'}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {isHistory
              ? 'Once a trail reaches 100% completion, it automatically appears here with its completion timestamp.'
              : 'Try clearing your filters or create a new trail to start tracking milestones.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roadmaps.map((rm, idx) => (
            <RoadmapCard key={rm._id} roadmap={rm} index={idx} />
          ))}
        </div>
      )}

      {/* Historical Completion Audit Log (in Completed History tab) */}
      {isHistory && (
        <div className="card-surface p-4 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Checkpoint Completion Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Timestamped record of your finished checkpoints across your trails
            </p>
          </div>
          {filteredCompletions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No completed checkpoints recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredCompletions.map((item) => {
                const cat = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.Personal;
                return (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <Link
                          to={`/roadmaps/${item.roadmapId}`}
                          className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        >
                          {item.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>{item.roadmapTitle}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cat.badge}`}
                          >
                            {item.category}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0 pl-7 sm:pl-0">
                      {formatDateTime(item.completedAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
