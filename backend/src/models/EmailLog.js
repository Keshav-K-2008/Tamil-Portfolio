import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema({
  recipient: { type: String, required: true },
  recipientName: { type: String, default: '' },
  subject: { type: String, required: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
  status: { type: String, enum: ['sent', 'failed'], required: true },
  providerMessageId: { type: String, default: '' },
  error: { type: String, default: '' },
  sentBy: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('EmailLog', emailLogSchema);
