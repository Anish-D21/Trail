import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Calendar,
  History,
} from 'lucide-react';
import { roadmapsApi, checkpointsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFocusTimer } from '../context/FocusTimerContext';
import { JourneyTimeline } from '../components/roadmaps/JourneyTimeline';
import { RoadmapFormModal } from '../components/roadmaps/RoadmapFormModal';
import { CheckpointModal } from '../components/roadmaps/CheckpointModal';
import { CelebrationModal } from '../components/roadmaps/CelebrationModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { TimelineSkeleton } from '../components/common/Skeletons';
import {
  CATEGORY_STYLES,
  formatDateTime,
  formatShortDate,
} from '../utils/constants';

export function RoadmapDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateUserStreak } = useAuth();
  const { addToast } = useToast();
  const { attachCheckpoint } = useFocusTimer();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [editRoadmapOpen, setEditRoadmapOpen] = useState(false);
  const [checkpointModalOpen, setCheckpointModalOpen] = useState(false);
  const [editingCheckpoint, setEditingCheckpoint] = useState(null);
  const [celebrateOpen, setCelebrateOpen] = useState(false);
  const [confirmDeleteRoadmap, setConfirmDeleteRoadmap] = useState(false);
  const [checkpointToDelete, setCheckpointToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadRoadmap = useCallback(async () => {
    try {
      const data = await roadmapsApi.getById(id);
      setRoadmap(data.roadmap);
    } catch (err) {
      addToast(err.message || 'Could not load roadmap', 'error');
      navigate('/roadmaps');
    } finally {
      setLoading(false);
    }
  }, [id, addToast, navigate]);

  useEffect(() => {
    loadRoadmap();
  }, [loadRoadmap]);

  const handleToggleCheckpoint = async (checkpointId) => {
    setTogglingId(checkpointId);
    try {
      const res = await checkpointsApi.toggle(checkpointId);
      setRoadmap(res.roadmap);
      if (res.streak) updateUserStreak(res.streak);
      if (res.justCompletedRoadmap) {
        setCelebrateOpen(true);
        addToast('Trail 100% completed! Added to Completed History.', 'celebrate');
      } else if (res.checkpoint.isCompleted) {
        addToast(`Completed "${res.checkpoint.title}"`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not update checkpoint', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleReorder = async (orderedIds) => {
    setRoadmap((prev) => {
      if (!prev) return prev;
      const map = new Map(prev.checkpoints.map((c) => [c._id, c]));
      const nextCheckpoints = orderedIds
        .map((cid, idx) => {
          const item = map.get(cid);
          return item ? { ...item, orderIndex: idx } : null;
        })
        .filter(Boolean);
      return { ...prev, checkpoints: nextCheckpoints };
    });

    try {
      const res = await checkpointsApi.reorder(id, orderedIds);
      setRoadmap(res.roadmap);
    } catch (err) {
      addToast(err.message || 'Failed to reorder checkpoints', 'error');
      loadRoadmap();
    }
  };

  const handleSaveCheckpoint = async (payload) => {
    if (editingCheckpoint) {
      const res = await checkpointsApi.update(editingCheckpoint._id, payload);
      setRoadmap(res.roadmap);
      if (res.streak) updateUserStreak(res.streak);
      addToast('Checkpoint updated', 'success');
    } else {
      const res = await checkpointsApi.create(id, payload);
      setRoadmap(res.roadmap);
      addToast('Checkpoint added to trail', 'success');
    }
  };

  const handleDeleteCheckpoint = async () => {
    if (!checkpointToDelete) return;
    setDeleting(true);
    try {
      const res = await checkpointsApi.remove(checkpointToDelete._id);
      setRoadmap(res.roadmap);
      if (res.streak) updateUserStreak(res.streak);
      if (res.justCompletedRoadmap) {
        setCelebrateOpen(true);
      }
      addToast('Checkpoint removed', 'info');
      setCheckpointToDelete(null);
    } catch (err) {
      addToast(err.message || 'Could not delete checkpoint', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleUpdateRoadmap = async (payload) => {
    const res = await roadmapsApi.update(id, payload);
    setRoadmap(res.roadmap);
    addToast('Trail details updated', 'success');
  };

  const handleToggleArchive = async () => {
    if (!roadmap) return;
    const nextStatus = roadmap.status === 'archived' ? 'active' : 'archived';
    try {
      const res = await roadmapsApi.update(id, { status: nextStatus });
      setRoadmap(res.roadmap);
      addToast(
        nextStatus === 'archived' ? 'Trail archived' : 'Trail restored to active',
        'info'
      );
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteRoadmap = async () => {
    setDeleting(true);
    try {
      const res = await roadmapsApi.remove(id);
      if (res.streak) updateUserStreak(res.streak);
      addToast('Trail deleted', 'info');
      navigate('/roadmaps');
    } catch (err) {
      addToast(err.message || 'Could not delete trail', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return <TimelineSkeleton />;
  }

  if (!roadmap) return null;

  const metrics = roadmap.metrics || {};
  const {
    totalCheckpoints = 0,
    completedCheckpoints = 0,
    remainingCheckpoints = 0,
    progressPercent = 0,
  } = metrics;

  const catStyle = CATEGORY_STYLES[roadmap.category] || CATEGORY_STYLES.Personal;
  const completedAudit = (roadmap.checkpoints || [])
    .filter((c) => c.isCompleted && c.completedAt)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Back breadcrumb & quick actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/roadmaps"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setEditRoadmapOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={handleToggleArchive}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {roadmap.status === 'archived' ? (
              <>
                <ArchiveRestore className="w-3.5 h-3.5" />
                Restore
              </>
            ) : (
              <>
                <Archive className="w-3.5 h-3.5" />
                Archive
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteRoadmap(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-slate-900 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Roadmap Hero & Live Progress Header Card */}
      <div className="card-surface p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${catStyle.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`} />
                {roadmap.category}
              </span>
              {roadmap.status === 'completed' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Completed {roadmap.completedAt ? formatShortDate(roadmap.completedAt) : ''}
                </span>
              )}
              {roadmap.status === 'archived' && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  Archived
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {roadmap.title}
            </h1>
            {roadmap.description && (
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {roadmap.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingCheckpoint(null);
              setCheckpointModalOpen(true);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-sm font-semibold shadow-sm transition-all shrink-0"
          >
            <Plus className="w-4 h-4 text-emerald-400 dark:text-emerald-200" />
            Add Checkpoint
          </button>
        </div>

        {/* Live Progress Metrics Strip */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-900 dark:bg-slate-800 text-white dark:border dark:border-slate-700">
                {completedCheckpoints} / {totalCheckpoints} Checkpoints Completed
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {remainingCheckpoints} remaining
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              {roadmap.targetDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Target {formatShortDate(roadmap.targetDate)}
                </span>
              )}
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                {progressPercent}%
              </span>
            </div>
          </div>

          <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className={`h-full rounded-full ${
                progressPercent === 100
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Main Start-to-Goal Timeline + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <JourneyTimeline
            roadmap={roadmap}
            checkpoints={roadmap.checkpoints || []}
            togglingId={togglingId}
            onToggleCheckpoint={handleToggleCheckpoint}
            onReorderCheckpoints={handleReorder}
            onEditCheckpoint={(cp) => {
              setEditingCheckpoint(cp);
              setCheckpointModalOpen(true);
            }}
            onDeleteCheckpoint={(cp) => setCheckpointToDelete(cp)}
            onAttachTimer={(cp) => attachCheckpoint(cp, roadmap.title)}
            onAddCheckpoint={() => {
              setEditingCheckpoint(null);
              setCheckpointModalOpen(true);
            }}
          />
        </div>

        {/* Trail Audit Log Sidebar */}
        <div className="card-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Completion Log
            </h3>
          </div>

          {completedAudit.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed py-2">
              Check off checkpoints along the timeline to record a timestamped log of your progress.
            </p>
          ) : (
            <div className="space-y-3">
              {completedAudit.map((cp) => (
                <div
                  key={cp._id}
                  className="flex items-start gap-2.5 text-xs border-l-2 border-emerald-400 pl-3 py-0.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {cp.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Finished {formatDateTime(cp.completedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <RoadmapFormModal
        isOpen={editRoadmapOpen}
        initialRoadmap={roadmap}
        onClose={() => setEditRoadmapOpen(false)}
        onSubmit={handleUpdateRoadmap}
      />

      <CheckpointModal
        isOpen={checkpointModalOpen}
        initialCheckpoint={editingCheckpoint}
        onClose={() => {
          setCheckpointModalOpen(false);
          setEditingCheckpoint(null);
        }}
        onSubmit={handleSaveCheckpoint}
      />

      <CelebrationModal
        isOpen={celebrateOpen}
        roadmap={roadmap}
        onClose={() => setCelebrateOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmDeleteRoadmap}
        title="Delete this trail?"
        description={`"${roadmap.title}" and all ${totalCheckpoints} of its checkpoints will be permanently removed.`}
        confirmLabel="Delete Trail"
        loading={deleting}
        onConfirm={handleDeleteRoadmap}
        onCancel={() => setConfirmDeleteRoadmap(false)}
      />

      <ConfirmModal
        isOpen={Boolean(checkpointToDelete)}
        title="Remove checkpoint?"
        description={
          checkpointToDelete
            ? `"${checkpointToDelete.title}" will be permanently removed from this trail.`
            : ''
        }
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={handleDeleteCheckpoint}
        onCancel={() => setCheckpointToDelete(null)}
      />
    </div>
  );
}
