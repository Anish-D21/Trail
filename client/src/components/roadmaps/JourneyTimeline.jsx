import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  Calendar,
  Timer,
  MapPin,
  Flag,
  Trophy,
  Plus,
} from 'lucide-react';
import {
  PRIORITY_STYLES,
  formatDateTime,
  formatShortDate,
} from '../../utils/constants';

export function JourneyTimeline({
  roadmap,
  checkpoints = [],
  onToggleCheckpoint,
  onReorderCheckpoints,
  onEditCheckpoint,
  onDeleteCheckpoint,
  onAttachTimer,
  onAddCheckpoint,
  togglingId = null,
}) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const total = checkpoints.length;
  const completedCount = checkpoints.filter((c) => c.isCompleted).length;
  const progressPercent = total === 0 ? 0 : Math.round((completedCount / total) * 100);
  const isAllDone = total > 0 && completedCount === total;

  const moveByIndex = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= checkpoints.length || fromIndex === toIndex) return;
    const next = [...checkpoints];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReorderCheckpoints(next.map((c) => c._id));
  };

  const handleDrop = (targetId) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIndex = checkpoints.findIndex((c) => c._id === draggedId);
    const toIndex = checkpoints.findIndex((c) => c._id === targetId);
    setDraggedId(null);
    setDragOverId(null);
    moveByIndex(fromIndex, toIndex);
  };

  return (
    <div className="relative">
      {/* START NODE */}
      <div className="relative flex items-start gap-3 sm:gap-4 pb-5 sm:pb-6">
        <div
          className="absolute left-4 sm:left-5 top-8 sm:top-10 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800"
          aria-hidden="true"
        >
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: total > 0 && completedCount > 0 ? '100%' : '0%' }}
            transition={{ duration: 0.4 }}
            className="w-full bg-emerald-500"
          />
        </div>

        <div className="relative z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm ring-4 ring-emerald-50 dark:ring-emerald-500/20 shrink-0">
          <MapPin className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl px-4 sm:px-5 py-3 sm:py-3.5 shadow-soft flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Start Node
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {roadmap.startLabel || 'Day 1 / Starting Point'}
            </h3>
          </div>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            Started {formatShortDate(roadmap.createdAt)}
          </span>
        </div>
      </div>

      {/* CHECKPOINTS LIST */}
      {checkpoints.length === 0 ? (
        <div className="relative flex items-center gap-3 sm:gap-4 pb-5 sm:pb-6">
          <div
            className="absolute left-4 sm:left-5 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800"
            aria-hidden="true"
          />
          <div className="relative z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center shrink-0">
            <Plus className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex-1 bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-5 sm:p-6 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No checkpoints on this trail yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Break your goal into concrete, achievable steps.
            </p>
            <button
              type="button"
              onClick={onAddCheckpoint}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-200" />
              Add First Checkpoint
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-0">
          <AnimatePresence initial={false}>
            {checkpoints.map((cp, index) => {
              const priority = PRIORITY_STYLES[cp.priority] || PRIORITY_STYLES.medium;
              const isToggling = togglingId === cp._id;
              const isDragTarget = dragOverId === cp._id && draggedId !== cp._id;
              const nextIsDone =
                index < checkpoints.length - 1
                  ? checkpoints[index + 1].isCompleted
                  : isAllDone;

              const ActionButtons = ({ mobile = false }) => (
                <div
                  className={
                    mobile
                      ? 'flex sm:hidden items-center justify-between pt-3 mt-3 border-t border-slate-100 dark:border-slate-800'
                      : 'hidden sm:flex items-center gap-1 shrink-0'
                  }
                >
                  <div className="flex items-center gap-1">
                    {!cp.isCompleted && (
                      <button
                        type="button"
                        onClick={() => onAttachTimer(cp)}
                        className="inline-flex items-center gap-1 p-2 sm:p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 transition-colors text-xs font-medium"
                        title="Start 25m focus session on this checkpoint"
                      >
                        <Timer className="w-4 h-4" />
                        {mobile && <span>Focus</span>}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moveByIndex(index, index - 1)}
                      disabled={index === 0}
                      className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveByIndex(index, index + 1)}
                      disabled={index === checkpoints.length - 1}
                      className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditCheckpoint(cp)}
                      className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Edit checkpoint"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCheckpoint(cp)}
                      className="p-2 sm:p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                      title="Delete checkpoint"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );

              return (
                <motion.div
                  key={cp._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  draggable
                  onDragStart={() => setDraggedId(cp._id)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverId !== cp._id) setDragOverId(cp._id);
                  }}
                  onDragLeave={() => {
                    if (dragOverId === cp._id) setDragOverId(null);
                  }}
                  onDrop={() => handleDrop(cp._id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className="relative flex items-start gap-3 sm:gap-4 pb-4 sm:pb-5"
                >
                  {/* Vertical Spine Connector */}
                  <div
                    className="absolute left-4 sm:left-5 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800"
                    aria-hidden="true"
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        height: cp.isCompleted ? (nextIsDone ? '100%' : '52%') : '0%',
                      }}
                      transition={{ duration: 0.35 }}
                      className="w-full bg-emerald-500"
                    />
                  </div>

                  {/* Interactive Checkpoint Node / Toggle Button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => onToggleCheckpoint(cp._id)}
                    disabled={isToggling}
                    title={
                      cp.isCompleted
                        ? 'Mark checkpoint as incomplete'
                        : 'Complete checkpoint'
                    }
                    className={`relative z-10 mt-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all shrink-0 ${
                      cp.isCompleted
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/25'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400'
                    }`}
                  >
                    {cp.isCompleted ? (
                      <motion.div
                        initial={{ scale: 0.5, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.75]" />
                      </motion.div>
                    ) : (
                      <span className="text-xs font-bold">{index + 1}</span>
                    )}
                  </motion.button>

                  {/* Checkpoint Card */}
                  <div
                    className={`flex-1 min-w-0 rounded-2xl border p-4 sm:p-5 transition-all ${
                      isDragTarget
                        ? 'border-indigo-400 ring-2 ring-indigo-500/25 bg-indigo-50/30 dark:bg-indigo-500/10'
                        : cp.isCompleted
                        ? 'bg-slate-50/80 dark:bg-slate-900/60 border-emerald-200/80 dark:border-emerald-500/25'
                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-soft hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-elevated'
                    } ${draggedId === cp._id ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span
                          className="mt-0.5 text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing hidden sm:inline-flex"
                          title="Drag to reorder"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4
                            onClick={() => onToggleCheckpoint(cp._id)}
                            className={`text-sm sm:text-base font-semibold cursor-pointer transition-colors leading-snug ${
                              cp.isCompleted
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100 hover:text-indigo-700 dark:hover:text-indigo-400'
                            }`}
                          >
                            {cp.title}
                          </h4>

                          {cp.notes && (
                            <p
                              className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${
                                cp.isCompleted
                                  ? 'text-slate-400 dark:text-slate-500'
                                  : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {cp.notes}
                            </p>
                          )}

                          {/* Metadata Badges */}
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${priority.badge}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${priority.dot}`}
                              />
                              {priority.label}
                            </span>

                            {cp.dueDate && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                Due {formatShortDate(cp.dueDate)}
                              </span>
                            )}

                            {cp.isCompleted && cp.completedAt && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                                <Check className="w-3 h-3" />
                                Done {formatDateTime(cp.completedAt)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Desktop Checkpoint Controls */}
                      <ActionButtons mobile={false} />
                    </div>

                    {/* Mobile Checkpoint Action Strip */}
                    <ActionButtons mobile />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* FINAL GOAL NODE */}
      <div className="relative flex items-start gap-3 sm:gap-4 pt-1">
        <div
          className={`relative z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
            isAllDone
              ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 dark:ring-emerald-500/25 shadow-md shadow-emerald-500/20'
              : 'bg-indigo-600 text-white ring-4 ring-indigo-50 dark:ring-indigo-500/20 shadow-sm'
          }`}
        >
          {isAllDone ? <Trophy className="w-4 h-4" /> : <Flag className="w-4 h-4" />}
        </div>

        <div
          className={`flex-1 min-w-0 rounded-2xl border px-4 sm:px-5 py-3.5 sm:py-4 transition-colors ${
            isAllDone
              ? 'bg-gradient-to-r from-emerald-50/90 to-white dark:from-emerald-500/15 dark:to-slate-900 border-emerald-200 dark:border-emerald-500/35 shadow-soft'
              : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-soft'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span
                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                  isAllDone
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                {isAllDone ? 'Destination Reached' : 'Final Goal Node'}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {roadmap.targetGoalLabel || 'Final Destination'}
              </h3>
            </div>

            <div>
              {isAllDone && roadmap.completedAt ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                  Completed {formatShortDate(roadmap.completedAt)}
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {progressPercent}% reached
                  {roadmap.targetDate
                    ? ` · Target ${formatShortDate(roadmap.targetDate)}`
                    : ''}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
