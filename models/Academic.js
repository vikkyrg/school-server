import mongoose from 'mongoose';

const academicSchema = new mongoose.Schema(
  {
    divisionName: {
      type: String,
      required: [true, 'Division name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    gradeRange: { type: String, default: '' },
    description: { type: String, default: '' },
    curriculum: { type: String, default: '' },
    teachingMethodology: { type: String, default: '' },
    subjects: [{ type: String }],
    facilities: [{ type: String }],
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

academicSchema.index({ order: 1 });

export default mongoose.model('Academic', academicSchema);
