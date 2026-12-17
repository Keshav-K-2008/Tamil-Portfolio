import { Router } from 'express';
import { getAdminProfile, getPublicProfile, updateProfile } from '../controllers/profileController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.get('/public', getPublicProfile);
router.get('/admin', requireAdmin, getAdminProfile);
router.put('/admin', requireAdmin, updateProfile);
export default router;
