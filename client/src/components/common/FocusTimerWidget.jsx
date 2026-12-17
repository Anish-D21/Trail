import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Coffee,
  Target,
  X,
} from 'lucide-react';
import { useFocusTimer } from '../../context/FocusTimerContext';

const formatClock = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export function FocusTimerWidget() {
  const {
    mode,
    secondsLeft,
    isRunning,
    isExpanded,
    setIsExpanded,
    attachedCheckpoint,
    completedSessions,
    progressPercent,
    startTimer,
    pauseTimer,
    resetTimer,
    switchMode,
    detachCheckpoint,
  } = useFocusTimer();

  return (
    <div className="fixed bottom-[76px] right-4 lg:bottom-6 lg:right-6 z-40">
      <AnimatePresence mode="wait">
        {isExpanded ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="w-[calc(100vw-2rem)] max-w-xs bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-elevated overflow-hidden"
          >
            {/* Top Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    mode === 'focus'
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300'
                      : 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                  }`}
                >
                  {mode === 'focus' ? (
                    <Timer className="w-4 h-4" />
                  ) : (
                    <Coffee className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Focus Timer
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {completedSessions} session{completedSessions === 1 ? '' : 's'} today
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Minimize focus timer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => switchMode('focus')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    mode === 'focus'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  Focus · 25m
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('break')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    mode === 'break'
                      ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  Break · 5m
                </button>
              </div>

              {/* Clock & Progress Bar */}
              <div className="text-center py-1">
                <div className="text-4xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {formatClock(secondsLeft)}
                </div>
                <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${
                      mode === 'focus' ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-emerald-500'
                    }`}
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>

              {/* Attached Checkpoint */}
              {attachedCheckpoint ? (
                <div className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/15 border border-indigo-100 dark:border-indigo-500/30">
                  <div className="flex items-start gap-2 min-w-0">
                    <Target className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {attachedCheckpoint.title}
                      </p>
                      {attachedCheckpoint.roadmapTitle && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {attachedCheckpoint.roadmapTitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={detachCheckpoint}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                    title="Detach checkpoint"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                  Tap the timer icon on any checkpoint to attach it.
                </p>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-2.5">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startTimer}
                    className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors ${
                      mode === 'focus'
                        ? 'bg-indigo-600 hover:bg-indigo-500'
                        : 'bg-emerald-600 hover:bg-emerald-500'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    Start
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resetTimer()}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="collapsed"
            type="button"
            onClick={() => setIsExpanded(true)}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            whileHover={{ y: -2 }}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-elevated hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isRunning
                  ? mode === 'focus'
                    ? 'bg-indigo-600 dark:bg-indigo-400 animate-pulse'
                    : 'bg-emerald-500 animate-pulse'
                  : 'bg-slate-300 dark:bg-slate-600'
              }`}
            />
            <Timer className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {formatClock(secondsLeft)}
            </span>
            {attachedCheckpoint && (
              <span className="hidden sm:inline max-w-[120px] truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-700 pl-2">
                {attachedCheckpoint.title}
              </span>
            )}
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
