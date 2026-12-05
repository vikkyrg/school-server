import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Faculty name is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    department: { type: String, default: '' },
    institution: { type: String, default: '' },
    qualification: { type: String, default: '' },
    experience: { type: String, default: '' },
    bio: { type: String, default: '' },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

facultySchema.index({ displayOrder: 1, name: 1 });

export default mongoose.model('Faculty', facultySchema);
