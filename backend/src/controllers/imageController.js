import multer from 'multer';
import { asyncHandler } from '../utils/asyncHandler.js';
import { savePublicImage } from '../services/fileStorage.js';

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Only JPG, PNG and WebP images are supported.');
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  }
}).single('image');

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' });
  const result = await savePublicImage(req.file.buffer, req.file.originalname, req.file.mimetype);
  res.status(201).json({ image: result });
});
