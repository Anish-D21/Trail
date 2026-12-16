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

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-elevated overflow-hidden sm:my-8"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {isEditing ? 'Edit Trail Details' : 'Create a New Trail'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Define your starting point, destination, and milestones.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto"
            >
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Trail Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Complete Exam Prep Plan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What are you aiming to accomplish?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    {ROADMAP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={form.targetDate}
                    onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Start Node Label
                  </label>
                  <input
                    type="text"
                    value={form.startLabel}
                    onChange={(e) => setForm({ ...form, startLabel: e.target.value })}
                    placeholder="Day 1 / Starting Point"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Final Goal Label
                  </label>
                  <input
                    type="text"
                    value={form.targetGoalLabel}
                    onChange={(e) =>
                      setForm({ ...form, targetGoalLabel: e.target.value })
                    }
                    placeholder="Final Destination"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              {!isEditing && (
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700">
                      Initial Checkpoints (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={() => setStarterCheckpoints((prev) => [...prev, ''])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 py-1 px-2"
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
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                        {starterCheckpoints.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setStarterCheckpoints((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors disabled:opacity-60"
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
