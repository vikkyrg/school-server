import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    migrationKey: { type: String, unique: true, sparse: true, trim: true },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
    },
    image: {
      data: { type: Buffer, default: null },
      contentType: { type: String, default: '' },
      filename: { type: String, default: '' },
    },
    eventDate: {
      type: Date,
      default: null,
    },
    startTime: {
      type: String,
      default: '',
      trim: true,
    },
    endTime: {
      type: String,
      default: '',
      trim: true,
    },
    venue: {
      type: String,
      default: '',
      trim: true,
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

eventSchema.index({ isActive: 1, displayOrder: 1, eventDate: 1 });

export default mongoose.model('Event', eventSchema);
