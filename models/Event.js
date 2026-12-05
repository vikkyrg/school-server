import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    displayDate: { type: String, default: '' },
    time: { type: String, default: '' },
    category: { type: String, default: 'General' },
    location: { type: String, default: 'Main Campus' },
    description: { type: String, default: '' },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

eventSchema.index({ date: -1 });

export default mongoose.model('Event', eventSchema);
