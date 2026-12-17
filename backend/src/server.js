import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/db.js';
import { createSessionMiddleware } from './config/session.js';
import { publicMediaDirectory } from './services/fileStorage.js';
import authRoutes from './routes/authRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { sameOriginForMutations } from './middleware/auth.js';

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((item) => item.trim()).filter(Boolean);

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet({
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://accounts.google.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
      frameSrc: ["'self'", 'https://accounts.google.com'],
      connectSrc: ["'self'", 'https://accounts.google.com']
    }
  }
}));
app.use(cors({ origin: allowedOrigins, credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(createSessionMiddleware());
app.use(sameOriginForMutations);
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'research-faculty-portfolio-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/media', imageRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin/email', emailRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);

if ((process.env.STORAGE_PROVIDER || 'local') === 'local') {
  app.use('/media', express.static(publicMediaDirectory(), { maxAge: '7d', immutable: true, fallthrough: false }));
}

app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 5000);
const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
connectDatabase().then(() => {
  app.listen(port, host, () => console.log(`API listening on http://${host}:${port}`));
}).catch((error) => {
  console.error('Could not start API:', error.message);
  process.exit(1);
});
