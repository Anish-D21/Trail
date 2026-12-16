import mongoose from 'mongoose';

export const ROADMAP_CATEGORIES = [
  'Tech',
  'Study',
  'Work',
  'Fitness',
  'Personal',
  'Creative',
];

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Roadmap title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: ROADMAP_CATEGORIES,
      default: 'Personal',
    },
    startLabel: {
      type: String,
      trim: true,
      default: 'Day 1 / Starting Point',
      maxlength: [100, 'Start label cannot exceed 100 characters'],
    },
    targetGoalLabel: {
      type: String,
      trim: true,
      default: 'Final Destination',
      maxlength: [100, 'Target goal label cannot exceed 100 characters'],
    },
    targetDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'archived'],
      default: 'active',
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

roadmapSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const Roadmap = mongoose.model('Roadmap', roadmapSchema);
