import mongoose from 'mongoose';

export const DOWNLOAD_CATEGORIES = [
  'Admissions',
  'Application Forms',
  'Academic',
  'Annual Reports',
  'Circulars',
];

const downloadFileSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: DOWNLOAD_CATEGORIES,
        message: 'Invalid document category',
      },
      required: [true, 'Category is required'],
      trim: true,
    },
    file: {
      data: {
        type: Buffer,
        required: [true, 'PDF file data is required'],
      },
      contentType: {
        type: String,
        required: [true, 'File content type is required'],
      },
      filename: {
        type: String,
        required: [true, 'Original filename is required'],
      },
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required'],
    },
    displayOrder: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    updatedDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

downloadFileSchema.index({ isActive: 1, category: 1, displayOrder: 1 });
downloadFileSchema.index({ displayOrder: 1, updatedDate: -1 });

export default mongoose.model('DownloadFile', downloadFileSchema);
