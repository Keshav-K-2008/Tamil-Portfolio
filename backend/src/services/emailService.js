import { Resend } from 'resend';
import { getPrivateAssetBuffer } from './fileStorage.js';

export async function sendCertificateEmail({ document, recipient, recipientName, subject, message }) {
  if (!process.env.RESEND_API_KEY) {
    const error = new Error('RESEND_API_KEY is not configured. Add it to the backend environment to enable email sending.');
    error.status = 503;
    throw error;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const pdf = await getPrivateAssetBuffer(document.originalFile);
  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM || 'Faculty Portfolio <onboarding@resend.dev>',
    to: [recipient],
    subject,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><p>Hello ${escapeHtml(recipientName || 'there')},</p><p>${escapeHtml(message || 'Please find your certificate attached.')}</p><p>Regards,<br/>Tamil Selvan M</p></div>`,
    attachments: [{ filename: `${safeFilename(document.title)}.pdf`, content: pdf.toString('base64') }]
  });
  if (result.error) throw new Error(result.error.message || 'Email provider rejected the message.');
  return result.data;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function safeFilename(value) {
  return String(value || 'certificate').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-') || 'certificate';
}
