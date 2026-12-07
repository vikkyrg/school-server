import mongoose from 'mongoose';

export const ACHIEVEMENT_CATEGORIES = ['academic', 'cultural', 'sports'];

const achievementSchema = new mongoose.Schema(
  {
    migrationKey: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Achievement title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: ACHIEVEMENT_CATEGORIES,
        message: 'Category must be academic, cultural, or sports',
      },
      required: [true, 'Category is required'],
      lowercase: true,
      trim: true,
    },
    eventDate: {
      type: Date,
      default: null,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    image: {
      data: {
        type: Buffer,
        default: null,
      },
      contentType: {
        type: String,
        default: '',
      },
      filename: {
        type: String,
        default: '',
      },
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

achievementSchema.index({ category: 1, isActive: 1, displayOrder: 1, eventDate: -1 });
achievementSchema.index({ category: 1, displayOrder: 1, createdAt: -1 });

export default mongoose.model('Achievement', achievementSchema);
