import Document from '../models/Document.js';
import EmailLog from '../models/EmailLog.js';
import AuditLog from '../models/AuditLog.js';
import { sendCertificateEmail } from '../services/emailService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const sendCertificate = asyncHandler(async (req, res) => {
  const { documentId, recipient, recipientName, subject, message } = req.body;
  if (!documentId || !recipient || !/^\S+@\S+\.\S+$/.test(recipient)) {
    return res.status(400).json({ message: 'A certificate and valid recipient email are required.' });
  }
  const document = await Document.findOne({ _id: documentId, category: 'certificate' });
  if (!document) return res.status(404).json({ message: 'Certificate not found.' });

  try {
    const result = await sendCertificateEmail({
      document,
      recipient,
      recipientName: recipientName || document.recipientName,
      subject: subject || `Certificate: ${document.title}`,
      message: message || 'Please find your certificate attached.'
    });
    const log = await EmailLog.create({
      recipient,
      recipientName: recipientName || document.recipientName,
      subject: subject || `Certificate: ${document.title}`,
      documentId: document._id,
      status: 'sent',
      providerMessageId: result?.id || '',
      sentBy: req.admin.email
    });
    await AuditLog.create({ adminEmail: req.admin.email, action: 'SEND_CERTIFICATE_EMAIL', resource: 'email', resourceId: log._id.toString(), ip: req.ip });
    return res.json({ success: true, log });
  } catch (error) {
    const log = await EmailLog.create({
      recipient,
      recipientName: recipientName || document.recipientName,
      subject: subject || `Certificate: ${document.title}`,
      documentId: document._id,
      status: 'failed',
      error: error.message,
      sentBy: req.admin.email
    });
    return res.status(502).json({ message: error.message, log });
  }
});

export const listEmailLogs = asyncHandler(async (req, res) => {
  const logs = await EmailLog.find().populate('documentId', 'title').sort({ createdAt: -1 }).limit(300).lean();
  res.json({ logs });
});
