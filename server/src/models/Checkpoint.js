import mongoose from 'mongoose';

const checkpointSchema = new mongoose.Schema(
  {
    roadmapId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roadmap',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Checkpoint title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    orderIndex: {
      type: Number,
      required: true,
      default: 0,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    estimatedMinutes: {
      type: Number,
      default: 30,
      min: [1, 'Estimated minutes must be at least 1'],
      max: [1440, 'Estimated minutes cannot exceed 1440'],
    },
    dueDate: {
      type: Date,
      default: null,
    },
    isCompleted: {
      type: Boolean,
      default: false,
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

checkpointSchema.index({ roadmapId: 1, orderIndex: 1 });
checkpointSchema.index({ userId: 1, isCompleted: 1, completedAt: -1 });

export const Checkpoint = mongoose.model('Checkpoint', checkpointSchema);
