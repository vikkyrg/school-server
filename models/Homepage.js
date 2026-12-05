import mongoose from 'mongoose';

const homepageSchema = new mongoose.Schema(
  {
    heroEyebrow: { type: String, default: 'ESTABLISHED 1964' },
    heroTitleLine1: { type: String, default: 'Growing Minds.' },
    heroTitleLine2: { type: String, default: 'Building Futures.' },
    heroDescription: {
      type: String,
      default: 'For over six decades, we have nurtured young minds through education rooted in values, discipline, curiosity, and opportunity.',
    },
    heroPrimaryCtaText: { type: String, default: 'Admissions Open 2026–27' },
    heroPrimaryCtaLink: { type: String, default: '/admissions' },
    heroSecondaryCtaText: { type: String, default: 'Explore Campus' },
    heroSecondaryCtaLink: { type: String, default: '/about' },
    heroImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    heroMobileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    highlights: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, default: 'Award' },
      },
    ],
    stats: [
      {
        label: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    sections: [
      {
        title: { type: String, required: true },
        subtitle: { type: String, default: '' },
        content: { type: String, default: '' },
        ctaText: { type: String, default: '' },
        ctaLink: { type: String, default: '' },
        imageUrl: { type: String, default: '' },
        isVisible: { type: Boolean, default: true },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Homepage', homepageSchema);
