import Admin from '../models/Admin.js';

export async function requireAdmin(req, res, next) {
  try {
    if (!req.session?.adminId) return res.status(401).json({ message: 'Admin authentication required.' });
    const admin = await Admin.findById(req.session.adminId).select('email name picture totpEnabled');
    if (!admin || !admin.totpEnabled) return res.status(401).json({ message: 'An active administrator session is required.' });
    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireGooglePending(req, res, next) {
  if (!req.session?.pendingAdminId) return res.status(401).json({ message: 'Complete Google sign-in first.' });
  next();
}

export function sameOriginForMutations(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  const allowed = (process.env.FRONTEND_URL || '').split(',').map((item) => item.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) return next();
  if (process.env.NODE_ENV !== 'production' && !origin) return next();
  return res.status(403).json({ message: 'Request origin is not allowed.' });
}
