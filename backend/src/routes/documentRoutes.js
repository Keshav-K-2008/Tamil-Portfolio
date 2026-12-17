import { Router } from 'express';
import { createDocument, deleteDocument, listAdminDocuments, adminDocumentDownload, adminDocumentView, pdfUpload, publicDocumentDownload, publicDocumentList, publicDocumentView, updateDocument } from '../controllers/documentController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// The portfolio and API commonly use different origins (for example, app and api subdomains).
// Remove Helmet's same-origin frame header only for the PDF viewer endpoints.
function allowPortfolioPdfFrame(req, res, next) {
  res.removeHeader('X-Frame-Options');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  next();
}
router.get('/public', publicDocumentList);
router.get('/public/:id/view', allowPortfolioPdfFrame, publicDocumentView);
router.get('/public/:id/download', publicDocumentDownload);
router.get('/admin', requireAdmin, listAdminDocuments);
router.get('/admin/:id/view', requireAdmin, allowPortfolioPdfFrame, adminDocumentView);
router.get('/admin/:id/download', requireAdmin, adminDocumentDownload);
router.post('/admin', requireAdmin, pdfUpload, createDocument);
router.patch('/admin/:id', requireAdmin, pdfUpload, updateDocument);
router.delete('/admin/:id', requireAdmin, deleteDocument);
export default router;
