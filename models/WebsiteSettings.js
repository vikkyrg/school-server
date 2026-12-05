import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema(
  {
    siteTitle: { type: String, default: 'Stracey Memorial Education Society' },
    shortName: { type: String, default: 'Stracey Memorial' },
    tagline: { type: String, default: 'Growing Minds. Building Futures.' },
    establishedYear: { type: String, default: '1964' },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    favicon: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    footerDescription: { type: String, default: '' },
    copyrightText: {
      type: String,
      default: '© 2026 Stracey Memorial Education Society. All rights reserved.',
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
