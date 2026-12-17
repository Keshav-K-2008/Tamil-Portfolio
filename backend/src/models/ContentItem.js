import mongoose from 'mongoose';

export const CONTENT_SECTIONS = [
  'publications', 'patents', 'projects', 'conferences', 'reviews', 'student-projects'
];

const contentItemSchema = new mongoose.Schema({
  section: { type: String, required: true, enum: CONTENT_SECTIONS, index: true },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  summary: { type: String, default: '', maxlength: 5000 },
  year: { type: Number, min: 1900, max: 2200 },
  status: { type: String, default: 'Published' },
  externalLink: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  isPublished: { type: Boolean, default: false, index: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

contentItemSchema.index({ section: 1, isPublished: 1, sortOrder: 1, year: -1 });
export default mongoose.model('ContentItem', contentItemSchema);
