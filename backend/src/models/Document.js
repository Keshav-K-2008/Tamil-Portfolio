import mongoose from 'mongoose';

const storedAssetSchema = new mongoose.Schema({
  provider: { type: String, enum: ['local', 'cloudinary'], required: true },
  publicId: { type: String, default: '' },
  path: { type: String, default: '' },
  bytes: { type: Number, default: 0 },
  format: { type: String, default: 'pdf' }
}, { _id: false });

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 250 },
  category: { type: String, enum: ['publication', 'patent', 'project', 'conference', 'review', 'certificate', 'cv', 'other'], default: 'other', index: true },
  description: { type: String, default: '' },
  originalFile: { type: storedAssetSchema, required: true },
  previewFile: { type: storedAssetSchema, required: true },
  accessMode: { type: String, enum: ['full', 'preview'], default: 'preview' },
  allowDownload: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: false, index: true },
  year: Number,
  pageCount: { type: Number, default: 1 },
  recipientName: { type: String, default: '' },
  recipientEmail: { type: String, default: '' }
}, { timestamps: true });

documentSchema.index({ category: 1, isPublished: 1, createdAt: -1 });
export default mongoose.model('Document', documentSchema);
