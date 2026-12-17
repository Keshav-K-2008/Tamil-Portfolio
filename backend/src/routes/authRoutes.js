import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAdmin, requireGooglePending } from '../middleware/auth.js';
import { confirmTwoFactorSetup, getCurrentAdmin, googleSignIn, logout, regenerateRecoveryCodes, startTwoFactorSetup, verifyTwoFactor } from '../controllers/authController.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many sign-in attempts. Please try again later.' } });
const totpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many two-factor attempts. Please wait before trying again.' } });

router.get('/me', getCurrentAdmin);
router.post('/google', authLimiter, googleSignIn);
router.post('/2fa/setup', authLimiter, requireGooglePending, startTwoFactorSetup);
router.post('/2fa/setup/confirm', totpLimiter, requireGooglePending, confirmTwoFactorSetup);
router.post('/2fa/verify', totpLimiter, requireGooglePending, verifyTwoFactor);
router.post('/2fa/recovery-codes', requireAdmin, regenerateRecoveryCodes);
router.post('/logout', logout);

export default router;
