import mongoose from 'mongoose';

const admissionSchema = new mongoose.Schema(
  {
    academicYear: { type: String, default: '2026–27' },
    isOpen: { type: Boolean, default: true },
    overviewTitle: { type: String, default: 'Admissions Open for 2026–27' },
    overviewDescription: { type: String, default: '' },
    instructions: [{ type: String }],
    eligibility: [
      {
        division: { type: String, required: true },
        criteria: { type: String, required: true },
      },
    ],
    importantDates: [
      {
        label: { type: String, required: true },
        date: { type: String, required: true },
      },
    ],
    documentsRequired: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Admission', admissionSchema);
