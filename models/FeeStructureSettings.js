import mongoose from 'mongoose';

const feeStructureSettingsSchema = new mongoose.Schema(
  {
    pageTitle: {
      type: String,
      default: 'Pre-University Course Fees (Indicative)',
      trim: true,
    },
    pageDescription: {
      type: String,
      default:
        'Fees are structured to provide modern laboratory maintenance, computer access, and library resources without prohibitive costs.',
      trim: true,
    },
    feeNote: {
      type: String,
      default:
        '* Note: Fee figures are approximate and subject to annual management resolution and board curriculum updates. Structured installments are available upon request at the accounts office.',
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('FeeStructureSettings', feeStructureSettingsSchema);
