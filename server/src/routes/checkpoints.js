import express from 'express';
import mongoose from 'mongoose';
import { Roadmap } from '../models/Roadmap.js';
import { Checkpoint } from '../models/Checkpoint.js';
import { requireAuth } from '../middleware/auth.js';
import { syncRoadmapCompletion } from '../utils/roadmapSync.js';
import { recalculateUserStreak } from '../utils/streak.js';

const router = express.Router();

router.use(requireAuth);

// POST /api/roadmaps/:roadmapId/checkpoints
router.post('/roadmaps/:roadmapId/checkpoints', async (req, res, next) => {
  try {
    const { roadmapId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(roadmapId)) {
      return res.status(400).json({ message: 'Invalid roadmap ID' });
    }

    const roadmap = await Roadmap.findOne({ _id: roadmapId, userId: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    const { title, notes = '', priority = 'medium', estimatedMinutes = 30, dueDate = null } =
      req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Checkpoint title is required' });
    }

    const count = await Checkpoint.countDocuments({ roadmapId, userId: req.user._id });

    const checkpoint = await Checkpoint.create({
      roadmapId,
      userId: req.user._id,
      title: String(title).trim(),
      notes: String(notes).trim(),
      orderIndex: count,
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      estimatedMinutes: Math.max(1, Math.min(1440, Number(estimatedMinutes) || 30)),
      dueDate: dueDate ? new Date(dueDate) : null,
      isCompleted: false,
      completedAt: null,
    });

    const synced = await syncRoadmapCompletion(roadmapId, req.user._id);

    return res.status(201).json({
      checkpoint,
      roadmap: {
        ...synced.roadmap,
        metrics: synced.metrics,
        checkpoints: synced.checkpoints,
      },
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/roadmaps/:roadmapId/checkpoints/reorder
router.put('/roadmaps/:roadmapId/checkpoints/reorder', async (req, res, next) => {
  try {
    const { roadmapId } = req.params;
    const { orderedIds } = req.body;

    if (!mongoose.Types.ObjectId.isValid(roadmapId)) {
      return res.status(400).json({ message: 'Invalid roadmap ID' });
    }
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ message: 'orderedIds array is required' });
    }

    const roadmap = await Roadmap.findOne({ _id: roadmapId, userId: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    const bulkOps = orderedIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id, index) => ({
        updateOne: {
          filter: { _id: id, roadmapId, userId: req.user._id },
          update: { $set: { orderIndex: index } },
        },
      }));

    if (bulkOps.length > 0) {
      await Checkpoint.bulkWrite(bulkOps);
    }

    const synced = await syncRoadmapCompletion(roadmapId, req.user._id);

    return res.json({
      roadmap: {
        ...synced.roadmap,
        metrics: synced.metrics,
        checkpoints: synced.checkpoints,
      },
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/checkpoints/:id
router.put('/checkpoints/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid checkpoint ID' });
    }

    const checkpoint = await Checkpoint.findOne({ _id: id, userId: req.user._id });
    if (!checkpoint) {
      return res.status(404).json({ message: 'Checkpoint not found' });
    }

    const { title, notes, priority, estimatedMinutes, dueDate, isCompleted } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: 'Checkpoint title cannot be empty' });
      }
      checkpoint.title = String(title).trim();
    }
    if (notes !== undefined) checkpoint.notes = String(notes).trim();
    if (priority !== undefined && ['low', 'medium', 'high'].includes(priority)) {
      checkpoint.priority = priority;
    }
    if (estimatedMinutes !== undefined) {
      checkpoint.estimatedMinutes = Math.max(
        1,
        Math.min(1440, Number(estimatedMinutes) || 30)
      );
    }
    if (dueDate !== undefined) {
      checkpoint.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (isCompleted !== undefined) {
      const nextCompleted = Boolean(isCompleted);
      if (nextCompleted !== checkpoint.isCompleted) {
        checkpoint.isCompleted = nextCompleted;
        checkpoint.completedAt = nextCompleted ? new Date() : null;
      }
    }

    await checkpoint.save();

    const synced = await syncRoadmapCompletion(checkpoint.roadmapId, req.user._id);
    const streak = await recalculateUserStreak(req.user._id);

    return res.json({
      checkpoint,
      roadmap: {
        ...synced.roadmap,
        metrics: synced.metrics,
        checkpoints: synced.checkpoints,
      },
      justCompletedRoadmap: synced.justCompleted,
      streak,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/checkpoints/:id/toggle
router.patch('/checkpoints/:id/toggle', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid checkpoint ID' });
    }

    const checkpoint = await Checkpoint.findOne({ _id: id, userId: req.user._id });
    if (!checkpoint) {
      return res.status(404).json({ message: 'Checkpoint not found' });
    }

    checkpoint.isCompleted = !checkpoint.isCompleted;
    checkpoint.completedAt = checkpoint.isCompleted ? new Date() : null;
    await checkpoint.save();

    const synced = await syncRoadmapCompletion(checkpoint.roadmapId, req.user._id);
    const streak = await recalculateUserStreak(req.user._id);

    return res.json({
      checkpoint,
      roadmap: {
        ...synced.roadmap,
        metrics: synced.metrics,
        checkpoints: synced.checkpoints,
      },
      justCompletedRoadmap: synced.justCompleted,
      streak,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/checkpoints/:id
router.delete('/checkpoints/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid checkpoint ID' });
    }

    const checkpoint = await Checkpoint.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!checkpoint) {
      return res.status(404).json({ message: 'Checkpoint not found' });
    }

    // Re-index remaining checkpoints cleanly
    const remaining = await Checkpoint.find({
      roadmapId: checkpoint.roadmapId,
      userId: req.user._id,
    }).sort({ orderIndex: 1, createdAt: 1 });

    if (remaining.length > 0) {
      await Checkpoint.bulkWrite(
        remaining.map((cp, idx) => ({
          updateOne: {
            filter: { _id: cp._id },
            update: { $set: { orderIndex: idx } },
          },
        }))
      );
    }

    const synced = await syncRoadmapCompletion(checkpoint.roadmapId, req.user._id);
    const streak = await recalculateUserStreak(req.user._id);

    return res.json({
      deletedId: id,
      roadmap: {
        ...synced.roadmap,
        metrics: synced.metrics,
        checkpoints: synced.checkpoints,
      },
      justCompletedRoadmap: synced.justCompleted,
      streak,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
