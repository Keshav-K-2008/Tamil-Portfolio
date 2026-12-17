import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  adminEmail: { type: String, required: true },
  action: { type: String, required: true },
  resource: { type: String, default: '' },
  resourceId: { type: String, default: '' },
  ip: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('AuditLog', auditLogSchema);
