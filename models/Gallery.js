import mongoose from 'mongoose';

export const GALLERY_CATEGORIES = ['Campus', 'Academics', 'Sports', 'Cultural', 'Events'];

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Image title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: GALLERY_CATEGORIES,
        message: 'Category must be one of: Campus, Academics, Sports, Cultural, Events',
      },
      trim: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryCategory',
    },
    imageData: {
      type: Buffer,
      required: [true, 'Image binary data is required'],
    },
    imageContentType: {
      type: String,
      required: [true, 'Image content type is required'],
    },
    imageOriginalName: {
      type: String,
      default: '',
    },
    imageSize: {
      type: Number,
      required: [true, 'Image size is required'],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

gallerySchema.index({ isPublished: 1, category: 1, createdAt: -1 });
gallerySchema.index({ isPublished: 1, createdAt: -1 });
gallerySchema.index({ createdAt: -1 });

export default mongoose.model('Gallery', gallerySchema);
