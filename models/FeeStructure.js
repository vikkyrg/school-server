import mongoose from 'mongoose';

const feeStructureSchema = new mongoose.Schema(
  {
    streamName: {
      type: String,
      required: [true, 'Stream / Course name is required'],
      trim: true,
    },
    subjectCombination: {
      type: String,
      required: [true, 'Subject combination is required'],
      trim: true,
    },
    firstPucFee: {
      type: Number,
      required: [true, 'I PUC fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    secondPucFee: {
      type: Number,
      required: [true, 'II PUC fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

feeStructureSchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });
feeStructureSchema.index({ displayOrder: 1, createdAt: 1 });

export default mongoose.model('FeeStructure', feeStructureSchema);
