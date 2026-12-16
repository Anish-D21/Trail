import { Roadmap } from '../models/Roadmap.js';
import { Checkpoint } from '../models/Checkpoint.js';

/**
 * Computes live progress metrics for a list of checkpoints.
 */
export const computeProgressMetrics = (checkpoints) => {
  const totalCheckpoints = checkpoints.length;
  const completedCheckpoints = checkpoints.filter((c) => c.isCompleted).length;
  const remainingCheckpoints = totalCheckpoints - completedCheckpoints;
  const progressPercent =
    totalCheckpoints === 0 ? 0 : Math.round((completedCheckpoints / totalCheckpoints) * 100);

  return {
    totalCheckpoints,
    completedCheckpoints,
    remainingCheckpoints,
    progressPercent,
  };
};

/**
 * Synchronizes a roadmap's status and completedAt timestamp when checkpoints change.
 * Returns { roadmap, metrics, justCompleted }.
 */
export const syncRoadmapCompletion = async (roadmapId, userId) => {
  const roadmap = await Roadmap.findOne({ _id: roadmapId, userId });
  if (!roadmap) {
    return null;
  }

  const checkpoints = await Checkpoint.find({ roadmapId, userId })
    .sort({ orderIndex: 1, createdAt: 1 })
    .lean();

  const metrics = computeProgressMetrics(checkpoints);
  const wasCompleted = roadmap.status === 'completed';
  let justCompleted = false;

  if (roadmap.status !== 'archived') {
    if (metrics.totalCheckpoints > 0 && metrics.completedCheckpoints === metrics.totalCheckpoints) {
      if (!wasCompleted) {
        roadmap.status = 'completed';
        roadmap.completedAt = new Date();
        await roadmap.save();
        justCompleted = true;
      }
    } else if (wasCompleted) {
      roadmap.status = 'active';
      roadmap.completedAt = null;
      await roadmap.save();
    }
  }

  return {
    roadmap: roadmap.toObject(),
    checkpoints,
    metrics,
    justCompleted,
  };
};
