import crypto from 'node:crypto';

function getKey() {
  const value = process.env.TOTP_ENCRYPTION_KEY || '';
  if (!/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new Error('TOTP_ENCRYPTION_KEY must be 64 hexadecimal characters.');
  }
  return Buffer.from(value, 'hex');
}

export function encryptSecret(plainText) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, encrypted].map((part) => part.toString('base64url')).join('.');
}

export function decryptSecret(payload) {
  const [ivValue, tagValue, encryptedValue] = String(payload || '').split('.');
  if (!ivValue || !tagValue || !encryptedValue) throw new Error('Stored 2FA secret is invalid.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(ivValue, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagValue, 'base64url'));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, 'base64url')),
    decipher.final()
  ]).toString('utf8');
}

export const makeRecoveryCodes = (count = 8) =>
  Array.from({ length: count }, () => crypto.randomBytes(5).toString('hex').toUpperCase());

export const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
