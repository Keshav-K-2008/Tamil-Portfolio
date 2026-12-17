import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { PDFDocument } from 'pdf-lib';
import { cloudinary, cloudinaryConfigured } from '../config/cloudinary.js';

const provider = () => process.env.STORAGE_PROVIDER || 'local';
const root = path.resolve(process.env.LOCAL_UPLOAD_DIR || './uploads');
const privateDir = path.join(root, 'private');
const publicDir = path.join(root, 'public');

async function ensureDirs() {
  await fs.mkdir(privateDir, { recursive: true });
  await fs.mkdir(publicDir, { recursive: true });
}

function uploadCloudinary(buffer, publicId, resourceType, deliveryType) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      resource_type: resourceType,
      type: deliveryType,
      public_id: publicId,
      overwrite: false,
      use_filename: false
    }, (error, result) => error ? reject(error) : resolve(result));
    stream.end(buffer);
  });
}

export async function savePrivatePdfPair(originalBuffer, originalName) {
  if (!Buffer.isBuffer(originalBuffer) || originalBuffer.subarray(0, 5).toString() !== '%PDF-') {
    const error = new Error('The uploaded file is not a valid PDF.');
    error.status = 400;
    throw error;
  }

  let source;
  try {
    source = await PDFDocument.load(originalBuffer, { ignoreEncryption: false });
  } catch {
    const error = new Error('The PDF could not be opened. Password-protected or damaged PDFs are not supported.');
    error.status = 400;
    throw error;
  }
  if (source.getPageCount() < 1) {
    const error = new Error('The PDF contains no pages.');
    error.status = 400;
    throw error;
  }

  const previewDoc = await PDFDocument.create();
  const [firstPage] = await previewDoc.copyPages(source, [0]);
  previewDoc.addPage(firstPage);
  const previewBuffer = Buffer.from(await previewDoc.save());
  const id = crypto.randomUUID();
  const safeBase = path.basename(originalName || 'document.pdf', path.extname(originalName || '.pdf'))
    .replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 50) || 'document';

  if (provider() === 'cloudinary') {
    if (!cloudinaryConfigured) throw new Error('Cloudinary is selected but its credentials are missing.');
    const [originalResult, previewResult] = await Promise.all([
      uploadCloudinary(originalBuffer, `research-documents/${id}-${safeBase}.pdf`, 'raw', 'private'),
      uploadCloudinary(previewBuffer, `research-previews/${id}-preview.pdf`, 'raw', 'private')
    ]);
    return {
      originalFile: { provider: 'cloudinary', publicId: originalResult.public_id, bytes: originalBuffer.length, format: 'pdf' },
      previewFile: { provider: 'cloudinary', publicId: previewResult.public_id, bytes: previewBuffer.length, format: 'pdf' },
      pageCount: source.getPageCount()
    };
  }

  await ensureDirs();
  const originalNameOnDisk = `${id}-original.pdf`;
  const previewNameOnDisk = `${id}-preview.pdf`;
  await Promise.all([
    fs.writeFile(path.join(privateDir, originalNameOnDisk), originalBuffer, { flag: 'wx' }),
    fs.writeFile(path.join(privateDir, previewNameOnDisk), previewBuffer, { flag: 'wx' })
  ]);
  return {
    originalFile: { provider: 'local', path: originalNameOnDisk, bytes: originalBuffer.length, format: 'pdf' },
    previewFile: { provider: 'local', path: previewNameOnDisk, bytes: previewBuffer.length, format: 'pdf' },
    pageCount: source.getPageCount()
  };
}

export async function getPrivateAssetUrl(asset, { attachment = false, expiresInSeconds = 600 } = {}) {
  if (!asset) throw new Error('File asset is missing.');
  if (asset.provider === 'cloudinary') {
    if (!cloudinaryConfigured) throw new Error('Cloudinary is not configured.');
    return cloudinary.utils.private_download_url(asset.publicId, asset.format || 'pdf', {
      resource_type: 'raw',
      type: 'private',
      expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds,
      attachment
    });
  }
  return null;
}

export async function getPrivateAssetBuffer(asset) {
  if (!asset) throw new Error('File asset is missing.');
  if (asset.provider === 'local') {
    const filePath = path.resolve(privateDir, path.basename(asset.path));
    return fs.readFile(filePath);
  }
  const url = await getPrivateAssetUrl(asset, { attachment: false, expiresInSeconds: 180 });
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to retrieve private file from storage (${response.status}).`);
  return Buffer.from(await response.arrayBuffer());
}

export async function removePrivateAsset(asset) {
  if (!asset) return;
  if (asset.provider === 'local') {
    const filePath = path.resolve(privateDir, path.basename(asset.path));
    await fs.rm(filePath, { force: true });
  } else if (asset.provider === 'cloudinary' && cloudinaryConfigured && asset.publicId) {
    await cloudinary.uploader.destroy(asset.publicId, { resource_type: 'raw', type: 'private', invalidate: true });
  }
}

export async function savePublicImage(buffer, originalName, mimeType) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
    const error = new Error('Only JPG, PNG and WebP images are supported.');
    error.status = 400;
    throw error;
  }
  const extension = mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1];
  const id = crypto.randomUUID();
  if (provider() === 'cloudinary') {
    if (!cloudinaryConfigured) throw new Error('Cloudinary is selected but its credentials are missing.');
    const result = await uploadCloudinary(buffer, `research-portfolio/images/${id}`, 'image', 'upload');
    return { url: result.secure_url, publicId: result.public_id, provider: 'cloudinary' };
  }
  await ensureDirs();
  const fileName = `${id}.${extension}`;
  await fs.writeFile(path.join(publicDir, fileName), buffer, { flag: 'wx' });
  return { url: `/media/${fileName}`, publicId: fileName, provider: 'local' };
}

export async function removePublicImage(asset) {
  if (!asset) return;
  if (asset.provider === 'cloudinary' && cloudinaryConfigured && asset.publicId) {
    await cloudinary.uploader.destroy(asset.publicId, { resource_type: 'image', invalidate: true });
  } else if (asset.provider === 'local' && asset.publicId) {
    await fs.rm(path.join(publicDir, path.basename(asset.publicId)), { force: true });
  }
}

export function publicMediaDirectory() {
  return publicDir;
}
