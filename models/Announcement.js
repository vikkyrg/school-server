import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    badge: { type: String, default: 'Notice' },
    date: { type: String, default: '' },
    urgent: { type: Boolean, default: false },
    summary: { type: String, default: '' },
    link: { type: String, default: '/admissions' },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

announcementSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model('Announcement', announcementSchema);
