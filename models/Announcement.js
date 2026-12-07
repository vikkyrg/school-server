import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    migrationKey: { type: String, unique: true, sparse: true, trim: true },
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Announcement description is required'],
      trim: true,
    },
    category: {
      type: String,
      default: 'General Notice',
      trim: true,
    },
    announcementDate: {
      type: Date,
      default: null,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    isImportant: {
      type: Boolean,
      default: false,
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

announcementSchema.index({ isActive: 1, expiryDate: 1, displayOrder: 1, announcementDate: -1 });

export default mongoose.model('Announcement', announcementSchema);
