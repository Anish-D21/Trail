import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Trash2, Compass } from 'lucide-react';
import { ROADMAP_CATEGORIES } from '../../utils/constants';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Personal',
  startLabel: 'Day 1 / Starting Point',
  targetGoalLabel: 'Final Destination',
  targetDate: '',
};

export function RoadmapFormModal({
  isOpen,
  initialRoadmap = null,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialRoadmap);
  const [form, setForm] = useState(EMPTY_FORM);
  const [starterCheckpoints, setStarterCheckpoints] = useState(['']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialRoadmap) {
      setForm({
        title: initialRoadmap.title || '',
        description: initialRoadmap.description || '',
        category: initialRoadmap.category || 'Personal',
        startLabel: initialRoadmap.startLabel || 'Day 1 / Starting Point',
        targetGoalLabel: initialRoadmap.targetGoalLabel || 'Final Destination',
        targetDate: initialRoadmap.targetDate
          ? new Date(initialRoadmap.targetDate).toISOString().slice(0, 10)
          : '',
      });
    } else {
      setForm(EMPTY_FORM);
      setStarterCheckpoints(['']);
    }
  }, [isOpen, initialRoadmap]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please give your trail a title.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        ...form,
        targetDate: form.targetDate || null,
      };
      if (!isEditing) {
        payload.initialCheckpoints = starterCheckpoints
          .map((t) => t.trim())
          .filter(Boolean)
          .map((title) => ({ title }));
      }
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save trail.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full sm:max-w-xl bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-elevated overflow-hidden sm:my-8"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {isEditing ? 'Edit Trail Details' : 'Create a New Trail'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Define your starting point, destination, and milestones.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto"
            >
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Trail Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Complete Exam Prep Plan"
                  className={inputCls}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What are you aiming to accomplish?"
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputCls}
                  >
                    {ROADMAP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={form.targetDate}
                    onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Start Node Label
                  </label>
                  <input
                    type="text"
                    value={form.startLabel}
                    onChange={(e) => setForm({ ...form, startLabel: e.target.value })}
                    placeholder="Day 1 / Starting Point"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Final Goal Label
                  </label>
                  <input
                    type="text"
                    value={form.targetGoalLabel}
                    onChange={(e) =>
                      setForm({ ...form, targetGoalLabel: e.target.value })
                    }
                    placeholder="Final Destination"
                    className={inputCls}
                  />
                </div>
              </div>

              {!isEditing && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Initial Checkpoints (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={() => setStarterCheckpoints((prev) => [...prev, ''])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 py-1 px-2"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add step
                    </button>
                  </div>
                  <div className="space-y-2">
                    {starterCheckpoints.map((val, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400 w-5 text-center">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => {
                            const next = [...starterCheckpoints];
                            next[idx] = e.target.value;
                            setStarterCheckpoints(next);
                          }}
                          placeholder={`Checkpoint ${idx + 1}...`}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
                        />
                        {starterCheckpoints.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setStarterCheckpoints((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 rounded-xl transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? 'Saving...'
                    : isEditing
                    ? 'Save Changes'
                    : 'Create Trail'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
