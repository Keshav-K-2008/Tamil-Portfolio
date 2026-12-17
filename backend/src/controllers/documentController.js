import multer from 'multer';
import Document from '../models/Document.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPrivateAssetUrl, removePrivateAsset, savePrivatePdfPair } from '../services/fileStorage.js';

export const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype !== 'application/pdf' || !file.originalname.toLowerCase().endsWith('.pdf')) {
      const error = new Error('Only PDF files are accepted.');
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  }
}).single('file');

const allowedCategories = ['publication', 'patent', 'project', 'conference', 'review', 'certificate', 'cv', 'other'];
const bool = (value, fallback = false) => value === undefined ? fallback : value === true || value === 'true';

export const listAdminDocuments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category && allowedCategories.includes(req.query.category)) filter.category = req.query.category;
  const documents = await Document.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ documents: documents.map(sanitizeDocument) });
});

export const createDocument = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose a PDF file to upload.' });
  const title = String(req.body.title || '').trim();
  const category = String(req.body.category || 'other');
  if (title.length < 2 || title.length > 250) return res.status(400).json({ message: 'Title must be between 2 and 250 characters.' });
  if (!allowedCategories.includes(category)) return res.status(400).json({ message: 'Invalid document category.' });
  const stored = await savePrivatePdfPair(req.file.buffer, req.file.originalname);
  const accessMode = req.body.accessMode === 'full' ? 'full' : 'preview';
  const document = await Document.create({
    title,
    category,
    description: String(req.body.description || '').slice(0, 2000),
    ...stored,
    accessMode,
    allowDownload: accessMode === 'full' && bool(req.body.allowDownload),
    isPublished: category === 'certificate' ? false : bool(req.body.isPublished),
    year: req.body.year ? Number(req.body.year) : undefined,
    recipientName: String(req.body.recipientName || '').slice(0, 150),
    recipientEmail: String(req.body.recipientEmail || '').slice(0, 180)
  });
  await AuditLog.create({ adminEmail: req.admin.email, action: 'UPLOAD_DOCUMENT', resource: category, resourceId: document._id.toString(), ip: req.ip });
  res.status(201).json({ document: sanitizeDocument(document.toObject()), pageCount: stored.pageCount });
});

export const updateDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) return res.status(404).json({ message: 'Document not found.' });

  // Validate visibility/category rules before writing or deleting any stored file.
  if (req.body.category !== undefined) {
    if (!allowedCategories.includes(req.body.category)) return res.status(400).json({ message: 'Invalid document category.' });
    if (document.category === 'certificate' && req.body.category !== 'certificate') {
      return res.status(403).json({ message: 'Private certificates cannot be converted into public documents.' });
    }
  }

  let replacedAssets = null;
  if (req.file) {
    const stored = await savePrivatePdfPair(req.file.buffer, req.file.originalname);
    replacedAssets = [document.originalFile, document.previewFile];
    document.originalFile = stored.originalFile;
    document.previewFile = stored.previewFile;
    document.pageCount = stored.pageCount;
  }

  if (req.body.title !== undefined) document.title = String(req.body.title).trim().slice(0, 250);
  if (req.body.description !== undefined) document.description = String(req.body.description).slice(0, 2000);
  if (req.body.category !== undefined) document.category = req.body.category;
  if (req.body.accessMode !== undefined) {
    document.accessMode = req.body.accessMode === 'full' ? 'full' : 'preview';
    if (document.accessMode === 'preview') document.allowDownload = false;
  }
  if (req.body.allowDownload !== undefined) document.allowDownload = document.accessMode === 'full' && bool(req.body.allowDownload);
  if (req.body.isPublished !== undefined) document.isPublished = document.category === 'certificate' ? false : bool(req.body.isPublished);
  if (document.category === 'certificate') { document.isPublished = false; document.allowDownload = false; }
  if (req.body.year !== undefined) document.year = req.body.year ? Number(req.body.year) : undefined;
  if (req.body.recipientName !== undefined) document.recipientName = String(req.body.recipientName).slice(0, 150);
  if (req.body.recipientEmail !== undefined) document.recipientEmail = String(req.body.recipientEmail).slice(0, 180);

  await document.save();
  // Remove superseded files only after the database record points at the replacement assets.
  if (replacedAssets) await Promise.allSettled(replacedAssets.map(removePrivateAsset));
  await AuditLog.create({ adminEmail: req.admin.email, action: 'UPDATE_DOCUMENT', resource: document.category, resourceId: document._id.toString(), ip: req.ip });
  res.json({ document: sanitizeDocument(document.toObject()) });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findByIdAndDelete(req.params.id);
  if (!document) return res.status(404).json({ message: 'Document not found.' });
  await Promise.all([removePrivateAsset(document.originalFile), removePrivateAsset(document.previewFile)]);
  await AuditLog.create({ adminEmail: req.admin.email, action: 'DELETE_DOCUMENT', resource: document.category, resourceId: document._id.toString(), ip: req.ip });
  res.json({ success: true });
});


export const adminDocumentView = asyncHandler(async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  const document = await Document.findById(req.params.id);
  if (!document) return res.status(404).json({ message: 'Document not found.' });
  const signedUrl = await getPrivateAssetUrl(document.originalFile, { attachment: false, expiresInSeconds: 3600 });
  if (signedUrl) return res.redirect(302, signedUrl);
  const { getPrivateAssetBuffer } = await import('../services/fileStorage.js');
  const buffer = await getPrivateAssetBuffer(document.originalFile);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=\"${safeFilename(document.title)}.pdf\"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.send(buffer);
});

export const adminDocumentDownload = asyncHandler(async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  const document = await Document.findById(req.params.id);
  if (!document) return res.status(404).json({ message: 'Document not found.' });
  const signedUrl = await getPrivateAssetUrl(document.originalFile, { attachment: true, expiresInSeconds: 300 });
  if (signedUrl) return res.redirect(302, signedUrl);
  const { getPrivateAssetBuffer } = await import('../services/fileStorage.js');
  const buffer = await getPrivateAssetBuffer(document.originalFile);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=\"${safeFilename(document.title)}.pdf\"`);
  res.send(buffer);
});

export const publicDocumentList = asyncHandler(async (req, res) => {
  const documents = await Document.find({ isPublished: true, category: { $ne: 'certificate' } })
    .select('title category description accessMode allowDownload year createdAt').sort({ year: -1, createdAt: -1 }).lean();
  res.json({ documents });
});

export const publicDocumentView = asyncHandler(async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  const document = await Document.findOne({ _id: req.params.id, isPublished: true, category: { $ne: 'certificate' } });
  if (!document) return res.status(404).json({ message: 'Published document not found.' });
  const asset = document.accessMode === 'full' ? document.originalFile : document.previewFile;
  const signedUrl = await getPrivateAssetUrl(asset, { attachment: false, expiresInSeconds: 3600 });
  if (signedUrl) return res.redirect(302, signedUrl);
  const fileName = asset.path;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  const { getPrivateAssetBuffer } = await import('../services/fileStorage.js');
  const buffer = await getPrivateAssetBuffer(asset);
  res.send(buffer);
});

export const publicDocumentDownload = asyncHandler(async (req, res) => {
  const document = await Document.findOne({ _id: req.params.id, isPublished: true, category: { $ne: 'certificate' } });
  if (!document || document.accessMode !== 'full' || !document.allowDownload) {
    return res.status(403).json({ message: 'Downloading this document is not permitted.' });
  }
  const signedUrl = await getPrivateAssetUrl(document.originalFile, { attachment: true, expiresInSeconds: 300 });
  if (signedUrl) return res.redirect(302, signedUrl);
  const { getPrivateAssetBuffer } = await import('../services/fileStorage.js');
  const buffer = await getPrivateAssetBuffer(document.originalFile);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename(document.title)}.pdf"`);
  res.send(buffer);
});

function sanitizeDocument(document) {
  return {
    _id: document._id,
    title: document.title,
    category: document.category,
    description: document.description,
    accessMode: document.accessMode,
    allowDownload: document.allowDownload,
    isPublished: document.isPublished,
    year: document.year,
    recipientName: document.recipientName,
    recipientEmail: document.recipientEmail,
    pageCount: document.pageCount,
    originalBytes: document.originalFile?.bytes,
    previewBytes: document.previewFile?.bytes,
    createdAt: document.createdAt
  };
}
function safeFilename(value) { return String(value || 'document').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-') || 'document'; }
