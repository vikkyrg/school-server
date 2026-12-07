import mongoose from 'mongoose';

const newsSchema = new mongoose.Schema(
  {
    migrationKey: { type: String, unique: true, sparse: true, trim: true },
    title: {
      type: String,
      required: [true, 'News title is required'],
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Full news content is required'],
      trim: true,
    },
    image: {
      data: { type: Buffer, default: null },
      contentType: { type: String, default: '' },
      filename: { type: String, default: '' },
    },
    category: {
      type: String,
      default: 'General News',
      trim: true,
    },
    author: {
      type: String,
      default: '',
      trim: true,
    },
    publishedDate: {
      type: Date,
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

newsSchema.index({ isActive: 1, displayOrder: 1, publishedDate: -1 });

export default mongoose.model('News', newsSchema);
