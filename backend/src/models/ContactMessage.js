import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 120 },
  email: { type: String, required: true, maxlength: 180 },
  subject: { type: String, default: '', maxlength: 200 },
  message: { type: String, required: true, maxlength: 5000 },
  status: { type: String, enum: ['new', 'read', 'archived'], default: 'new' }
}, { timestamps: true });

export default mongoose.model('ContactMessage', contactMessageSchema);
