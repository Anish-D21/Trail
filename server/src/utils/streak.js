import { Checkpoint } from '../models/Checkpoint.js';
import { User } from '../models/User.js';

/**
 * Formats a Date to YYYY-MM-DD in UTC for consistent daily streak tracking.
 */
export const toDayKey = (date) => {
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
};

/**
 * Recomputes a user's consecutive active day streak from their completed checkpoints
 * and persists streakCount and lastActiveDate on the User document.
 */
export const recalculateUserStreak = async (userId) => {
  const completed = await Checkpoint.find({
    userId,
    isCompleted: true,
    completedAt: { $ne: null },
  })
    .select('completedAt')
    .sort({ completedAt: -1 })
    .lean();

  if (completed.length === 0) {
    await User.findByIdAndUpdate(userId, {
      streakCount: 0,
      lastActiveDate: null,
    });
    return { streakCount: 0, lastActiveDate: null };
  }

  const daySet = new Set(completed.map((c) => toDayKey(c.completedAt)));
  const lastActiveDate = completed[0].completedAt;

  const today = new Date();
  const todayKey = toDayKey(today);

  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = toDayKey(yesterday);

  // Streak remains active if user completed at least one checkpoint today or yesterday
  let cursorDate = null;
  if (daySet.has(todayKey)) {
    cursorDate = new Date(today);
  } else if (daySet.has(yesterdayKey)) {
    cursorDate = new Date(yesterday);
  }

  let streakCount = 0;
  if (cursorDate) {
    while (daySet.has(toDayKey(cursorDate))) {
      streakCount += 1;
      cursorDate.setUTCDate(cursorDate.getUTCDate() - 1);
    }
  }

  await User.findByIdAndUpdate(userId, {
    streakCount,
    lastActiveDate,
  });

  return { streakCount, lastActiveDate };
};
