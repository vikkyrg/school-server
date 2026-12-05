import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    altPhone: { type: String, default: '' },
    email: { type: String, default: '' },
    admissionEmail: { type: String, default: '' },
    officeHours: { type: String, default: '' },
    mapEmbedUrl: { type: String, default: '' },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Contact', contactSchema);
