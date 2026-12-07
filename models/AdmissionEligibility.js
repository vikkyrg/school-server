import mongoose from 'mongoose';

const admissionEligibilitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document or eligibility title is required'],
      trim: true,
    },
    description: {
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

admissionEligibilitySchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });
admissionEligibilitySchema.index({ displayOrder: 1, createdAt: 1 });

export default mongoose.model('AdmissionEligibility', admissionEligibilitySchema);
