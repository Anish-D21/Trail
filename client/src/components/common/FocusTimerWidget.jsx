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
            className="w-[calc(100vw-2rem)] max-w-xs bg-white border border-slate-200/90 rounded-2xl shadow-elevated overflow-hidden"
          >
            {/* Top Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    mode === 'focus'
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  {mode === 'focus' ? (
                    <Timer className="w-4 h-4" />
                  ) : (
                    <Coffee className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Focus Timer
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {completedSessions} session{completedSessions === 1 ? '' : 's'} today
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Minimize focus timer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => switchMode('focus')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    mode === 'focus'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Focus · 25m
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('break')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    mode === 'break'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Break · 5m
                </button>
              </div>

              {/* Clock & Progress Bar */}
              <div className="text-center py-1">
                <div className="text-4xl font-bold tracking-tight tabular-nums text-slate-900">
                  {formatClock(secondsLeft)}
                </div>
                <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${
                      mode === 'focus' ? 'bg-indigo-600' : 'bg-emerald-500'
                    }`}
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>

              {/* Attached Checkpoint */}
              {attachedCheckpoint ? (
                <div className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
                  <div className="flex items-start gap-2 min-w-0">
                    <Target className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {attachedCheckpoint.title}
                      </p>
                      {attachedCheckpoint.roadmapTitle && (
                        <p className="text-[11px] text-slate-500 truncate">
                          {attachedCheckpoint.roadmapTitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={detachCheckpoint}
                    className="text-slate-400 hover:text-slate-600 p-1"
                    title="Detach checkpoint"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-center text-slate-500">
                  Tap the timer icon on any checkpoint to attach it.
                </p>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-2.5">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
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
                        ? 'bg-indigo-600 hover:bg-indigo-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    Start
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resetTimer()}
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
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
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white border border-slate-200/90 shadow-elevated hover:border-slate-300 transition-colors"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isRunning
                  ? mode === 'focus'
                    ? 'bg-indigo-600 animate-pulse'
                    : 'bg-emerald-500 animate-pulse'
                  : 'bg-slate-300'
              }`}
            />
            <Timer className="w-4 h-4 text-slate-700" />
            <span className="text-xs font-bold tabular-nums text-slate-900">
              {formatClock(secondsLeft)}
            </span>
            {attachedCheckpoint && (
              <span className="hidden sm:inline max-w-[120px] truncate text-[11px] font-medium text-slate-500 border-l border-slate-200 pl-2">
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
