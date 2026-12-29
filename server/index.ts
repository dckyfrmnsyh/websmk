import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import { Prisma } from '@prisma/client';

import { prisma } from './lib/prisma';
import { UPLOADS_DIR, DIST_DIR } from './lib/paths';
import { HttpError } from './lib/http';
import { optionalAuth } from './lib/auth';
import { ensureDefaultAdmin } from './lib/seed';

import { authRouter } from './routes/auth.routes';
import { contentRouter } from './routes/content.routes';
import { articlesRouter } from './routes/articles.routes';
import { cmsRouter } from './routes/cms.routes';

const app = express();
const PORT = Number(process.env.PORT) || 8787;

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* ----------------------------- API routes ----------------------------- */

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'smkn1-tana-tidung-api', time: new Date().toISOString() });
});

app.use('/api', optionalAuth);
app.use('/api/auth', authRouter);
app.use('/api', contentRouter);
app.use('/api', articlesRouter);
app.use('/api', cmsRouter);

/* --------------------------- Static file serving ---------------------- */

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1h' }));

// Jika frontend sudah di-build (npm run build), sajikan dari Express juga.
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

/* ------------------------------ 404 & errors -------------------------- */

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError || (typeof err?.status === 'number' && err.status >= 400 && err.status < 600)) {
    res.status(err.status).json({ error: err.message || 'Permintaan tidak valid.' });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Ukuran file terlalu besar. Maksimal ukuran gambar adalah 2MB.' });
      return;
    }
    res.status(400).json({ error: `Gagal mengunggah file: ${err.message}` });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'Data dengan nilai unik tersebut sudah ada (duplikat).' });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: 'Data tidak ditemukan.' });
      return;
    }
    if (err.code === 'P2003') {
      res.status(400).json({ error: 'Data masih direferensikan oleh data lain.' });
      return;
    }
  }

  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Format JSON pada request tidak valid.' });
    return;
  }

  console.error('[API ERROR]', err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

/* -------------------------------- Start ------------------------------- */

async function start() {
  if (!process.env.JWT_SECRET) {
    console.warn('[server] JWT_SECRET belum diatur di .env — memakai secret default untuk development.');
  }

  try {
    await prisma.$connect();
    await ensureDefaultAdmin();
  } catch (err: any) {
    console.error('\n[server] Gagal terhubung ke database MySQL / menyiapkan admin awal.');
    console.error('         Pastikan MySQL (Laragon) sudah berjalan dan DATABASE_URL di .env benar.');
    console.error('         Detail:', err?.message || err);
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] API SMKN 1 Tana Tidung berjalan di http://localhost:${PORT}`);
    console.log(`[server] Uploads: ${UPLOADS_DIR}`);
  });
}

start();
