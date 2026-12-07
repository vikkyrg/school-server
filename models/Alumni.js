import mongoose from 'mongoose';

const alumniSchema = new mongoose.Schema(
  {
    migrationKey: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Alumni name is required'],
      trim: true,
    },
    qualification: {
      type: String,
      required: [true, 'Qualification / Stream is required'],
      trim: true,
    },
    profession: {
      type: String,
      default: '',
      trim: true,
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
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

alumniSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
alumniSchema.index({ displayOrder: 1, createdAt: -1 });

export default mongoose.model('Alumni', alumniSchema);
