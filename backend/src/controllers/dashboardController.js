import ContentItem from '../models/ContentItem.js';
import Document from '../models/Document.js';
import ContactMessage from '../models/ContactMessage.js';
import EmailLog from '../models/EmailLog.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboardSummary = asyncHandler(async (req, res) => {
  const [content, documents, privateCertificates, newMessages, recentEmails, recentActivity] = await Promise.all([
    ContentItem.countDocuments({ isPublished: true }),
    Document.countDocuments({ isPublished: true, category: { $ne: 'certificate' } }),
    Document.countDocuments({ category: 'certificate' }),
    ContactMessage.countDocuments({ status: 'new' }),
    EmailLog.find().sort({ createdAt: -1 }).limit(5).lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(8).lean()
  ]);
  res.json({ summary: { publishedContent: content, publishedDocuments: documents, certificates: privateCertificates, newMessages }, recentEmails, recentActivity });
});
