import { OAuth2Client } from 'google-auth-library';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import Admin from '../models/Admin.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { decryptSecret, encryptSecret, makeRecoveryCodes, sha256 } from '../utils/crypto.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function allowedEmails() {
  return (process.env.ADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => req.session.regenerate((error) => error ? reject(error) : resolve()));
}

function saveSession(req) {
  return new Promise((resolve, reject) => req.session.save((error) => error ? reject(error) : resolve()));
}

export const googleSignIn = asyncHandler(async (req, res) => {
  const credential = req.body?.credential;
  if (!credential || typeof credential !== 'string') return res.status(400).json({ message: 'Google credential is required.' });
  if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ message: 'Google sign-in is not configured on the server.' });

  const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    return res.status(401).json({ message: 'Google account verification failed.' });
  }
  const email = payload.email.toLowerCase();
  if (!allowedEmails().includes(email)) return res.status(403).json({ message: 'This Google account is not authorized to administer this portfolio.' });

  let admin = await Admin.findOne({ email });
  if (admin && admin.googleSub !== payload.sub) {
    return res.status(403).json({ message: 'The Google account identity does not match the registered administrator.' });
  }
  if (!admin) {
    admin = await Admin.create({ googleSub: payload.sub, email, name: payload.name || '', picture: payload.picture || '' });
  } else {
    admin.name = payload.name || admin.name;
    admin.picture = payload.picture || admin.picture;
    await admin.save();
  }

  // Rotate the anonymous session after successful Google identity verification.
  await regenerateSession(req);
  req.session.pendingAdminId = admin._id.toString();
  req.session.pendingEmail = admin.email;
  req.session.authStage = admin.totpEnabled ? 'totp' : 'setup';
  await saveSession(req);
  res.json({ next: admin.totpEnabled ? 'verify-2fa' : 'setup-2fa', email: admin.email });
});

export const startTwoFactorSetup = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.session.pendingAdminId);
  if (!admin) return res.status(401).json({ message: 'Admin account not found.' });
  if (admin.totpEnabled) return res.status(409).json({ message: 'Two-factor authentication is already enabled.' });

  const secret = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(admin.email, 'Tamil Selvan M Research Portfolio', secret);
  req.session.pendingTotpSecret = secret;
  await saveSession(req);
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);
  res.json({ qrCodeDataUrl, manualKey: secret, account: admin.email });
});

async function completeLogin(req, admin, res, recoveryCodes = [], usedRecoveryCode = false) {
  await regenerateSession(req);
  req.session.adminId = admin._id.toString();
  req.session.authenticatedAt = Date.now();
  await saveSession(req);
  admin.lastLoginAt = new Date();
  await admin.save();
  await AuditLog.create({ adminEmail: admin.email, action: 'LOGIN', resource: 'admin', ip: req.ip });
  if (usedRecoveryCode) res.set('X-Recovery-Code-Used', 'true');
  res.json({ success: true, admin: { email: admin.email, name: admin.name, picture: admin.picture }, recoveryCodes });
}

export const confirmTwoFactorSetup = asyncHandler(async (req, res) => {
  const secret = req.session.pendingTotpSecret;
  if (!secret) return res.status(400).json({ message: 'Start the 2FA setup process again.' });
  const token = String(req.body?.token || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(token) || !authenticator.check(token, secret)) {
    return res.status(400).json({ message: 'The verification code is invalid. Check your authenticator app and try again.' });
  }
  const admin = await Admin.findById(req.session.pendingAdminId);
  if (!admin) return res.status(401).json({ message: 'Admin account not found.' });
  const recoveryCodes = makeRecoveryCodes(8);
  admin.totpSecretEncrypted = encryptSecret(secret);
  admin.totpEnabled = true;
  admin.recoveryCodeHashes = recoveryCodes.map(sha256);
  await admin.save();
  await completeLogin(req, admin, res, recoveryCodes);
});

export const verifyTwoFactor = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.session.pendingAdminId);
  if (!admin || !admin.totpEnabled || !admin.totpSecretEncrypted) {
    return res.status(400).json({ message: 'Two-factor authentication is not configured. Start setup instead.' });
  }
  const token = String(req.body?.token || '').trim();
  let valid = false;
  let usedRecoveryCode = false;

  if (/^\d{6}$/.test(token)) {
    valid = authenticator.check(token, decryptSecret(admin.totpSecretEncrypted));
  } else {
    const hash = sha256(token.replace(/\s/g, '').toUpperCase());
    const index = admin.recoveryCodeHashes.indexOf(hash);
    if (index >= 0) {
      admin.recoveryCodeHashes.splice(index, 1);
      usedRecoveryCode = true;
      valid = true;
      await admin.save();
    }
  }
  if (!valid) return res.status(401).json({ message: 'The 2FA code is invalid.' });
  await completeLogin(req, admin, res, [], usedRecoveryCode);
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  if (!req.session?.adminId) return res.json({ authenticated: false });
  const admin = await Admin.findById(req.session.adminId).select('email name picture totpEnabled recoveryCodeHashes');
  if (!admin) return res.json({ authenticated: false });
  res.json({ authenticated: true, admin: { email: admin.email, name: admin.name, picture: admin.picture, totpEnabled: admin.totpEnabled, remainingRecoveryCodes: admin.recoveryCodeHashes.length } });
});

export const regenerateRecoveryCodes = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.session.adminId);
  if (!admin || !admin.totpEnabled) return res.status(400).json({ message: '2FA is not enabled.' });
  const codes = makeRecoveryCodes(8);
  admin.recoveryCodeHashes = codes.map(sha256);
  await admin.save();
  await AuditLog.create({ adminEmail: admin.email, action: 'REGENERATE_RECOVERY_CODES', resource: 'security', ip: req.ip });
  res.json({ recoveryCodes: codes });
});

export const logout = asyncHandler(async (req, res) => {
  const adminId = req.session?.adminId;
  if (adminId) {
    const admin = await Admin.findById(adminId).select('email');
    if (admin) await AuditLog.create({ adminEmail: admin.email, action: 'LOGOUT', resource: 'admin', ip: req.ip });
  }
  await new Promise((resolve, reject) => req.session.destroy((error) => error ? reject(error) : resolve()));
  res.clearCookie('research_portfolio.sid', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
  res.json({ success: true });
});
