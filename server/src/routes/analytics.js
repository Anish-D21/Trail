import express from 'express';
import { Roadmap } from '../models/Roadmap.js';
import { Checkpoint } from '../models/Checkpoint.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { recalculateUserStreak, toDayKey } from '../utils/streak.js';

const router = express.Router();

router.use(requireAuth);

// GET /api/analytics/summary
router.get('/summary', async (req, res, next) => {
  try {
    const userId = req.user._id;
    await recalculateUserStreak(userId);

    const [user, roadmaps, checkpoints] = await Promise.all([
      User.findById(userId).lean(),
      Roadmap.find({ userId }).lean(),
      Checkpoint.find({ userId }).sort({ completedAt: -1, createdAt: -1 }).lean(),
    ]);

    const roadmapMap = new Map(roadmaps.map((r) => [String(r._id), r]));
    const validCheckpoints = checkpoints.filter((c) =>
      roadmapMap.has(String(c.roadmapId))
    );

    const totalCheckpoints = validCheckpoints.length;
    const completedCheckpointsList = validCheckpoints.filter((c) => c.isCompleted);
    const completedCheckpoints = completedCheckpointsList.length;
    const overallCompletionRate =
      totalCheckpoints === 0 ? 0 : Math.round((completedCheckpoints / totalCheckpoints) * 100);

    const activeRoadmapsCount = roadmaps.filter((r) => r.status === 'active').length;
    const completedRoadmapsCount = roadmaps.filter((r) => r.status === 'completed').length;

    // Group completions by YYYY-MM-DD
    const completionsByDay = new Map();
    for (const cp of completedCheckpointsList) {
      if (!cp.completedAt) continue;
      const key = toDayKey(cp.completedAt);
      completionsByDay.set(key, (completionsByDay.get(key) || 0) + 1);
    }

    // Last 14 days velocity chart
    const today = new Date();
    const velocity14Days = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const dateKey = toDayKey(d);
      const count = completionsByDay.get(dateKey) || 0;
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      velocity14Days.push({
        date: dateKey,
        label,
        completed: count,
      });
    }

    // Last 30 days activity heatmap
    const heatmap30Days = [];
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const dateKey = toDayKey(d);
      const count = completionsByDay.get(dateKey) || 0;
      let level = 0;
      if (count >= 4) level = 4;
      else if (count === 3) level = 3;
      else if (count === 2) level = 2;
      else if (count === 1) level = 1;

      heatmap30Days.push({
        date: dateKey,
        label: d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        }),
        count,
        level,
      });
    }

    // Category breakdown
    const categoryStats = new Map();
    for (const rm of roadmaps) {
      if (!categoryStats.has(rm.category)) {
        categoryStats.set(rm.category, {
          category: rm.category,
          roadmapsCount: 0,
          totalCheckpoints: 0,
          completedCheckpoints: 0,
        });
      }
      categoryStats.get(rm.category).roadmapsCount += 1;
    }

    for (const cp of validCheckpoints) {
      const rm = roadmapMap.get(String(cp.roadmapId));
      const cat = rm.category;
      if (!categoryStats.has(cat)) {
        categoryStats.set(cat, {
          category: cat,
          roadmapsCount: 0,
          totalCheckpoints: 0,
          completedCheckpoints: 0,
        });
      }
      const stat = categoryStats.get(cat);
      stat.totalCheckpoints += 1;
      if (cp.isCompleted) {
        stat.completedCheckpoints += 1;
      }
    }

    const categoryBreakdown = Array.from(categoryStats.values()).sort(
      (a, b) => b.totalCheckpoints - a.totalCheckpoints
    );

    // Recent completion audit log (top 30)
    const recentCompletions = completedCheckpointsList
      .filter((c) => c.completedAt)
      .slice(0, 30)
      .map((c) => {
        const rm = roadmapMap.get(String(c.roadmapId));
        return {
          id: c._id,
          title: c.title,
          roadmapId: c.roadmapId,
          roadmapTitle: rm.title,
          category: rm.category,
          priority: c.priority,
          completedAt: c.completedAt,
        };
      });

    return res.json({
      kpis: {
        totalCheckpoints,
        completedCheckpoints,
        overallCompletionRate,
        streakCount: user?.streakCount || 0,
        lastActiveDate: user?.lastActiveDate || null,
        activeRoadmapsCount,
        completedRoadmapsCount,
        totalRoadmapsCount: roadmaps.length,
      },
      velocity14Days,
      heatmap30Days,
      categoryBreakdown,
      recentCompletions,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
