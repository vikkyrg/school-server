import mongoose from 'mongoose';

const calendarEventSchema = new mongoose.Schema(
  {
    migrationKey: { type: String, unique: true, sparse: true, trim: true },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    eventDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    category: {
      type: String,
      default: 'Academic',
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

calendarEventSchema.index({ isActive: 1, eventDate: 1, displayOrder: 1 });

export default mongoose.model('CalendarEvent', calendarEventSchema);
