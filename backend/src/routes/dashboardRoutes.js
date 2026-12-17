import { Router } from 'express';
import { dashboardSummary } from '../controllers/dashboardController.js';
import { requireAdmin } from '../middleware/auth.js';
const router = Router();
router.get('/summary', requireAdmin, dashboardSummary);
export default router;
