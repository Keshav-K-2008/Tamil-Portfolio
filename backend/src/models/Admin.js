import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  googleSub: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, lowercase: true, unique: true },
  name: { type: String, default: '' },
  picture: { type: String, default: '' },
  totpSecretEncrypted: { type: String, default: '' },
  totpEnabled: { type: Boolean, default: false },
  recoveryCodeHashes: { type: [String], default: [] },
  lastLoginAt: Date
}, { timestamps: true });

export default mongoose.model('Admin', adminSchema);
