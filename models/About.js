import mongoose from 'mongoose';

const aboutSchema = new mongoose.Schema(
  {
    introduction: {
      title: { type: String, default: 'About Stracey Memorial Education Society' },
      description: { type: String, default: '' },
      image: {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    },
    history: {
      title: { type: String, default: 'Our Heritage Since 1964' },
      content: { type: String, default: '' },
      milestones: [
        {
          year: { type: String, required: true },
          title: { type: String, required: true },
          description: { type: String, default: '' },
        },
      ],
    },
    vision: { type: String, default: '' },
    mission: [{ type: String }],
    principalMessage: {
      title: { type: String, default: '' },
      name: { type: String, default: '' },
      qualification: { type: String, default: '' },
      designation: { type: String, default: '' },
      image: {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
      paragraphs: [{ type: String }],
    },
    achievements: [
      {
        title: { type: String, required: true },
        year: { type: String, default: '' },
        description: { type: String, default: '' },
      },
    ],
    infrastructure: [
      {
        name: { type: String, required: true },
        description: { type: String, default: '' },
        image: {
          url: { type: String, default: '' },
          publicId: { type: String, default: '' },
        },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('About', aboutSchema);
