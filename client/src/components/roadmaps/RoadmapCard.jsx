import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Flag,
  MapPin,
} from 'lucide-react';
import { CATEGORY_STYLES, formatShortDate } from '../../utils/constants';

export function RoadmapCard({ roadmap, index = 0 }) {
  const {
    _id,
    title,
    description,
    category,
    startLabel,
    targetGoalLabel,
    targetDate,
    status,
    completedAt,
    metrics = {},
  } = roadmap;

  const {
    totalCheckpoints = 0,
    completedCheckpoints = 0,
    remainingCheckpoints = 0,
    progressPercent = 0,
  } = metrics;

  const catStyle = CATEGORY_STYLES[category] || CATEGORY_STYLES.Personal;
  const isCompleted = status === 'completed';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.05, 0.25) }}
    >
      <Link
        to={`/roadmaps/${_id}`}
        className="group block card-surface card-hover p-4 sm:p-5 h-full flex flex-col justify-between"
      >
        <div>
          {/* Top badges */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${catStyle.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`} />
              {category}
            </span>

            {isCompleted ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {completedCheckpoints} / {totalCheckpoints} Done
              </span>
            )}
          </div>

          {/* Title & description */}
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
            {title}
          </h3>
          {description && (
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}

          {/* Start -> Destination Mini Trail */}
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/90 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate font-medium text-slate-700 dark:text-slate-200">
              {startLabel || 'Start'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <Flag className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="truncate font-medium text-slate-700 dark:text-slate-200">
              {targetGoalLabel || 'Goal'}
            </span>
          </div>
        </div>

        {/* Progress & Footer */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {progressPercent}% complete
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {remainingCheckpoints === 0 && totalCheckpoints > 0
                  ? 'All checkpoints reached'
                  : `${remainingCheckpoints} remaining`}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  progressPercent === 100
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-indigo-600 to-emerald-500'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3 min-w-0">
              {(isCompleted ? completedAt : targetDate) ? (
                <span className="inline-flex items-center gap-1 truncate">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {isCompleted
                    ? `Finished ${formatShortDate(completedAt)}`
                    : `Target ${formatShortDate(targetDate)}`}
                </span>
              ) : (
                <span className="text-slate-400 dark:text-slate-500">Open trail</span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform shrink-0">
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
