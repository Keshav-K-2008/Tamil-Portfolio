import { Router } from 'express';
import { imageUpload, uploadImage } from '../controllers/imageController.js';
import { requireAdmin } from '../middleware/auth.js';
const router = Router();
router.post('/admin/images', requireAdmin, imageUpload, uploadImage);
export default router;
