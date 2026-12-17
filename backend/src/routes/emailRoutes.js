import { Router } from 'express';
import { listEmailLogs, sendCertificate } from '../controllers/emailController.js';
import { requireAdmin } from '../middleware/auth.js';
const router = Router();
router.get('/logs', requireAdmin, listEmailLogs);
router.post('/send-certificate', requireAdmin, sendCertificate);
export default router;
