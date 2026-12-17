import { z } from 'zod';
import ContentItem, { CONTENT_SECTIONS } from '../models/ContentItem.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const itemSchema = z.object({
  title: z.string().trim().min(2).max(300),
  summary: z.string().max(5000).optional().default(''),
  year: z.coerce.number().int().min(1900).max(2200).optional().or(z.literal('')),
  status: z.string().max(100).optional().default('Published'),
  externalLink: z.string().max(1000).optional().default(''),
  imageUrl: z.string().max(1000).optional().default(''),
  data: z.record(z.any()).optional().default({}),
  isPublished: z.coerce.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0)
});

function validateSection(section) {
  if (!CONTENT_SECTIONS.includes(section)) {
    const error = new Error('Unknown content section.');
    error.status = 404;
    throw error;
  }
}

export const publicContent = asyncHandler(async (req, res) => {
  validateSection(req.params.section);
  const items = await ContentItem.find({ section: req.params.section, isPublished: true })
    .sort({ sortOrder: 1, year: -1, createdAt: -1 }).lean();
  res.json({ items });
});

export const adminContentList = asyncHandler(async (req, res) => {
  validateSection(req.params.section);
  const items = await ContentItem.find({ section: req.params.section })
    .sort({ sortOrder: 1, year: -1, createdAt: -1 }).lean();
  res.json({ items });
});

export const createContent = asyncHandler(async (req, res) => {
  validateSection(req.params.section);
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Please check the content fields.', errors: parsed.error.issues });
  const item = await ContentItem.create({ section: req.params.section, ...parsed.data });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'CREATE_CONTENT', resource: req.params.section, resourceId: item._id.toString(), ip: req.ip });
  res.status(201).json({ item });
});

export const updateContent = asyncHandler(async (req, res) => {
  validateSection(req.params.section);
  const parsed = itemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Please check the content fields.', errors: parsed.error.issues });
  const item = await ContentItem.findOneAndUpdate(
    { _id: req.params.id, section: req.params.section }, parsed.data, { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ message: 'Content item not found.' });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'UPDATE_CONTENT', resource: req.params.section, resourceId: item._id.toString(), ip: req.ip });
  res.json({ item });
});

export const deleteContent = asyncHandler(async (req, res) => {
  validateSection(req.params.section);
  const item = await ContentItem.findOneAndDelete({ _id: req.params.id, section: req.params.section });
  if (!item) return res.status(404).json({ message: 'Content item not found.' });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'DELETE_CONTENT', resource: req.params.section, resourceId: item._id.toString(), ip: req.ip });
  res.json({ success: true });
});
