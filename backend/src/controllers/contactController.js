import { z } from 'zod';
import ContactMessage from '../models/ContactMessage.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().max(200).optional().default(''),
  message: z.string().trim().min(10).max(5000)
});

export const createContactMessage = asyncHandler(async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Please check the contact form fields.' });
  const record = await ContactMessage.create(parsed.data);
  res.status(201).json({ success: true, message: 'Your message has been received.', id: record._id });
});

export const listContactMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
  res.json({ messages });
});

export const updateContactMessage = asyncHandler(async (req, res) => {
  const status = ['new', 'read', 'archived'].includes(req.body.status) ? req.body.status : null;
  if (!status) return res.status(400).json({ message: 'Invalid message status.' });
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!message) return res.status(404).json({ message: 'Message not found.' });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'UPDATE_CONTACT_MESSAGE', resource: 'contact', resourceId: message._id.toString(), ip: req.ip });
  res.json({ message });
});

export const deleteContactMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) return res.status(404).json({ message: 'Message not found.' });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'DELETE_CONTACT_MESSAGE', resource: 'contact', resourceId: message._id.toString(), ip: req.ip });
  res.json({ success: true });
});
