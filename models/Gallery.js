import mongoose from 'mongoose';

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Image title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryCategory',
    },
    caption: { type: String, default: '' },
    image: {
      url: { type: String, required: [true, 'Image URL is required'] },
      publicId: { type: String, default: '' },
    },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

gallerySchema.index({ category: 1, createdAt: -1 });

export default mongoose.model('Gallery', gallerySchema);
