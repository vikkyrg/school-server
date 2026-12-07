import mongoose from 'mongoose';

export const ADMISSION_ENQUIRY_STATUSES = [
  'new',
  'contacted',
  'follow-up-required',
  'application-in-progress',
  'completed',
  'rejected',
];

const admissionEnquirySchema = new mongoose.Schema(
  {
    parentName: {
      type: String,
      required: [true, 'Parent / Guardian name is required'],
      trim: true,
    },
    studentName: {
      type: String,
      required: [true, 'Student full name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
    },
    applyingClass: {
      type: String,
      required: [true, 'Applying division / class is required'],
      trim: true,
    },
    previousSchool: {
      type: String,
      default: '',
      trim: true,
    },
    residentialAddress: {
      type: String,
      default: '',
      trim: true,
    },
    specialRequests: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ADMISSION_ENQUIRY_STATUSES,
      default: 'new',
    },
  },
  { timestamps: true }
);

admissionEnquirySchema.index({ status: 1, createdAt: -1 });
admissionEnquirySchema.index({ createdAt: -1 });

export default mongoose.model('AdmissionEnquiry', admissionEnquirySchema);
