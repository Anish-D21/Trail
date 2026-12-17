import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, Sparkles, ArrowRight, X } from 'lucide-react';

const PARTICLES = [
  { x: -90, y: -60, color: '#10B981', delay: 0.05 },
  { x: 95, y: -55, color: '#4F46E5', delay: 0.08 },
  { x: -120, y: 15, color: '#34D399', delay: 0.12 },
  { x: 115, y: 25, color: '#818CF8', delay: 0.1 },
  { x: -55, y: -95, color: '#F59E0B', delay: 0.06 },
  { x: 60, y: -90, color: '#10B981', delay: 0.14 },
  { x: -75, y: 65, color: '#6366F1', delay: 0.09 },
  { x: 80, y: 70, color: '#059669', delay: 0.11 },
];

export function CelebrationModal({ isOpen, roadmap, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && roadmap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-emerald-200 dark:border-emerald-500/30 shadow-elevated p-7 text-center overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative mx-auto w-20 h-20 flex items-center justify-center mb-5">
              {PARTICLES.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                  animate={{ x: p.x, y: p.y, opacity: 0, scale: 1.2 }}
                  transition={{ duration: 0.95, delay: p.delay, ease: 'easeOut' }}
                  style={{ backgroundColor: p.color }}
                  className="absolute w-2.5 h-2.5 rounded-full pointer-events-none"
                />
              ))}
              <motion.div
                initial={{ scale: 0.6, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 340, damping: 16 }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25"
              >
                <Trophy className="w-8 h-8" />
              </motion.div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              100% Trail Completed
            </span>

            <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
              Destination Reached!
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              You completed every checkpoint on{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {roadmap.title}
              </span>
              . It has been logged to your Completed History.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Stay on Trail
              </button>
              <Link
                to="/history"
                onClick={onClose}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                Completed History
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
