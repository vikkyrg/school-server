import mongoose from 'mongoose';

export const GENERAL_ENQUIRY_STATUSES = ['new', 'read', 'replied', 'closed'];

const generalEnquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    department: {
      type: String,
      default: 'General Inquiries',
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: GENERAL_ENQUIRY_STATUSES,
      default: 'new',
    },
  },
  { timestamps: true }
);

generalEnquirySchema.index({ status: 1, createdAt: -1 });
generalEnquirySchema.index({ createdAt: -1 });

export default mongoose.model('GeneralEnquiry', generalEnquirySchema);
