import express from 'express';
import mongoose from 'mongoose';
import { Roadmap, ROADMAP_CATEGORIES } from '../models/Roadmap.js';
import { Checkpoint } from '../models/Checkpoint.js';
import { requireAuth } from '../middleware/auth.js';
import { computeProgressMetrics } from '../utils/roadmapSync.js';
import { recalculateUserStreak } from '../utils/streak.js';

const router = express.Router();

router.use(requireAuth);

// GET /api/roadmaps
router.get('/', async (req, res, next) => {
  try {
    const { status = 'all', category = 'all', search = '' } = req.query;
    const filter = { userId: req.user._id };

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    const roadmaps = await Roadmap.find(filter).sort({ createdAt: -1 }).lean();
    const roadmapIds = roadmaps.map((r) => r._id);

    const checkpoints = await Checkpoint.find({
      userId: req.user._id,
      roadmapId: { $in: roadmapIds },
    })
      .sort({ orderIndex: 1, createdAt: 1 })
      .lean();

    const checkpointsByRoadmap = new Map();
    for (const cp of checkpoints) {
      const key = String(cp.roadmapId);
      if (!checkpointsByRoadmap.has(key)) {
        checkpointsByRoadmap.set(key, []);
      }
      checkpointsByRoadmap.get(key).push(cp);
    }

    const searchLower = String(search).trim().toLowerCase();

    const enriched = roadmaps
      .map((rm) => {
        const rmCheckpoints = checkpointsByRoadmap.get(String(rm._id)) || [];
        const metrics = computeProgressMetrics(rmCheckpoints);
        return {
          ...rm,
          metrics,
          checkpoints: rmCheckpoints,
        };
      })
      .filter((rm) => {
        if (!searchLower) return true;
        const inTitle = rm.title.toLowerCase().includes(searchLower);
        const inDesc = (rm.description || '').toLowerCase().includes(searchLower);
        const inCheckpoints = rm.checkpoints.some((c) =>
          c.title.toLowerCase().includes(searchLower)
        );
        return inTitle || inDesc || inCheckpoints;
      });

    return res.json({ roadmaps: enriched, categories: ROADMAP_CATEGORIES });
  } catch (error) {
    next(error);
  }
});

// POST /api/roadmaps
router.post('/', async (req, res, next) => {
  try {
    const {
      title,
      description = '',
      category = 'Personal',
      startLabel = 'Day 1 / Starting Point',
      targetGoalLabel = 'Final Destination',
      targetDate = null,
      initialCheckpoints = [],
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Roadmap title is required' });
    }

    const validCategory = ROADMAP_CATEGORIES.includes(category) ? category : 'Personal';

    const roadmap = await Roadmap.create({
      userId: req.user._id,
      title: String(title).trim(),
      description: String(description).trim(),
      category: validCategory,
      startLabel: String(startLabel || 'Day 1 / Starting Point').trim(),
      targetGoalLabel: String(targetGoalLabel || 'Final Destination').trim(),
      targetDate: targetDate ? new Date(targetDate) : null,
      status: 'active',
    });

    let createdCheckpoints = [];
    if (Array.isArray(initialCheckpoints) && initialCheckpoints.length > 0) {
      const docs = initialCheckpoints
        .filter((item) => item && String(item.title || '').trim())
        .map((item, idx) => ({
          roadmapId: roadmap._id,
          userId: req.user._id,
          title: String(item.title).trim(),
          notes: String(item.notes || '').trim(),
          orderIndex: idx,
          priority: ['low', 'medium', 'high'].includes(item.priority)
            ? item.priority
            : 'medium',
          estimatedMinutes: Math.max(1, Math.min(1440, Number(item.estimatedMinutes) || 30)),
          dueDate: item.dueDate ? new Date(item.dueDate) : null,
          isCompleted: false,
          completedAt: null,
        }));

      if (docs.length > 0) {
        createdCheckpoints = await Checkpoint.insertMany(docs);
      }
    }

    const metrics = computeProgressMetrics(createdCheckpoints);

    return res.status(201).json({
      roadmap: {
        ...roadmap.toObject(),
        metrics,
        checkpoints: createdCheckpoints,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/roadmaps/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid roadmap ID' });
    }

    const roadmap = await Roadmap.findOne({ _id: id, userId: req.user._id }).lean();
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    const checkpoints = await Checkpoint.find({
      roadmapId: roadmap._id,
      userId: req.user._id,
    })
      .sort({ orderIndex: 1, createdAt: 1 })
      .lean();

    const metrics = computeProgressMetrics(checkpoints);

    return res.json({
      roadmap: {
        ...roadmap,
        metrics,
        checkpoints,
      },
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/roadmaps/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid roadmap ID' });
    }

    const roadmap = await Roadmap.findOne({ _id: id, userId: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    const { title, description, category, startLabel, targetGoalLabel, targetDate, status } =
      req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      roadmap.title = String(title).trim();
    }
    if (description !== undefined) roadmap.description = String(description).trim();
    if (category !== undefined && ROADMAP_CATEGORIES.includes(category)) {
      roadmap.category = category;
    }
    if (startLabel !== undefined) {
      roadmap.startLabel = String(startLabel || 'Day 1 / Starting Point').trim();
    }
    if (targetGoalLabel !== undefined) {
      roadmap.targetGoalLabel = String(targetGoalLabel || 'Final Destination').trim();
    }
    if (targetDate !== undefined) {
      roadmap.targetDate = targetDate ? new Date(targetDate) : null;
    }
    if (status !== undefined && ['active', 'completed', 'archived'].includes(status)) {
      roadmap.status = status;
      if (status === 'completed' && !roadmap.completedAt) {
        roadmap.completedAt = new Date();
      } else if (status === 'active') {
        roadmap.completedAt = null;
      }
    }

    await roadmap.save();

    const checkpoints = await Checkpoint.find({
      roadmapId: roadmap._id,
      userId: req.user._id,
    })
      .sort({ orderIndex: 1, createdAt: 1 })
      .lean();

    const metrics = computeProgressMetrics(checkpoints);

    return res.json({
      roadmap: {
        ...roadmap.toObject(),
        metrics,
        checkpoints,
      },
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/roadmaps/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid roadmap ID' });
    }

    const roadmap = await Roadmap.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    await Checkpoint.deleteMany({ roadmapId: roadmap._id, userId: req.user._id });
    const streak = await recalculateUserStreak(req.user._id);

    return res.json({
      message: 'Roadmap deleted',
      deletedId: id,
      streak,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
