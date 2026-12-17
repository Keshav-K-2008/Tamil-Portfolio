import { Router } from 'express';
import { adminContentList, createContent, deleteContent, publicContent, updateContent } from '../controllers/contentController.js';
import { requireAdmin } from '../middleware/auth.js';
import Admin from '../models/Admin.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const attachAdmin = asyncHandler(async (req, res, next) => {
  req.admin = await Admin.findById(req.session.adminId).select('email name');
  if (!req.admin) return res.status(401).json({ message: 'Admin account not found.' });
  next();
});

router.get('/public/:section', publicContent);
router.get('/admin/:section', requireAdmin, attachAdmin, adminContentList);
router.post('/admin/:section', requireAdmin, attachAdmin, createContent);
router.patch('/admin/:section/:id', requireAdmin, attachAdmin, updateContent);
router.delete('/admin/:section/:id', requireAdmin, attachAdmin, deleteContent);

export default router;
