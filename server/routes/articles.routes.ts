import { Router } from 'express';
import crypto from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  asyncHandler,
  camelizeShallow,
  HttpError,
  normalizeStatus,
  parseOptionalDate,
  snakeKeys,
  toInt,
} from '../lib/http';
import {
  hasPermission,
  requireAuth,
  requirePermission,
} from '../lib/auth';

export const articlesRouter = Router();

/* ============================================================
 * ARTICLES
 * ============================================================ */

/** GET /api/articles?status=published|draft|archived|all */
articlesRouter.get(
  '/articles',
  asyncHandler(async (req, res) => {
    const rawStatus = String(req.query.status ?? 'published').toLowerCase();
    const status = ['draft', 'published', 'archived', 'all'].includes(rawStatus) ? rawStatus : 'published';

    // Konten non-publik hanya boleh diakses admin yang berhak.
    if (status !== 'published') {
      const admin = req.admin;
      const allowed = admin ? await hasPermission(admin, 'articles', 'read') : false;
      if (!allowed) {
        throw new HttpError(401, 'Silakan login untuk melihat artikel non-publik.');
      }
    }

    const where: Prisma.ArticleWhereInput =
      status === 'all'
        ? {}
        : status === 'published'
          ? { status: 'published', publishedAt: { lte: new Date() } }
          : { status };

    const rows = await prisma.article.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.json(rows.map(snakeKeys));
  })
);

/** POST /api/articles */
articlesRouter.post(
  '/articles',
  requireAuth,
  requirePermission('articles', 'create'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) throw new HttpError(400, 'Judul artikel wajib diisi.');

    const publishedAt = parseOptionalDate(body.publishedAt);

    const created = await prisma.article.create({
      data: {
        id: body.id ? String(body.id) : crypto.randomUUID(),
        title,
        summary: String(body.summary ?? ''),
        content: String(body.content ?? ''),
        category: String(body.category || 'Informasi'),
        date: String(body.date || new Date().toISOString().slice(0, 10)),
        imageUrl: body.imageUrl != null ? String(body.imageUrl) : '',
        status: normalizeStatus(body.status),
        publishedAt: publishedAt ?? new Date(),
        customFields: body.customFields === null ? Prisma.JsonNull : (body.customFields ?? undefined),
        views: toInt(body.views, 0),
        likes: toInt(body.likes, 0),
      },
    });

    res.status(201).json(snakeKeys(created));
  })
);

/** PUT /api/articles/:id */
articlesRouter.put(
  '/articles/:id',
  requireAuth,
  requirePermission('articles', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const data: Prisma.ArticleUpdateInput = {};

    if ('title' in body) data.title = String(body.title ?? '').trim() || 'Tanpa Judul';
    if ('summary' in body) data.summary = String(body.summary ?? '');
    if ('content' in body) data.content = String(body.content ?? '');
    if ('category' in body) data.category = String(body.category || 'Informasi');
    if ('date' in body) data.date = String(body.date ?? '');
    if ('imageUrl' in body) data.imageUrl = body.imageUrl != null ? String(body.imageUrl) : '';
    if ('status' in body) data.status = normalizeStatus(body.status);
    if ('publishedAt' in body) {
      const publishedAt = parseOptionalDate(body.publishedAt);
      if (publishedAt) data.publishedAt = publishedAt;
    }
    if ('customFields' in body) {
      data.customFields = body.customFields === null ? Prisma.JsonNull : body.customFields;
    }
    if ('views' in body) data.views = toInt(body.views, 0);
    if ('likes' in body) data.likes = toInt(body.likes, 0);

    const updated = await prisma.article.update({
      where: { id: req.params.id },
      data,
    });

    res.json(snakeKeys(updated));
  })
);

/** DELETE /api/articles/:id */
articlesRouter.delete(
  '/articles/:id',
  requireAuth,
  requirePermission('articles', 'delete'),
  asyncHandler(async (req, res) => {
    await prisma.article.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * ARTICLE LIKES
 * ============================================================ */

/** GET /api/articles/:id/likes?device_id=xxx */
articlesRouter.get(
  '/articles/:id/likes',
  asyncHandler(async (req, res) => {
    const article = await prisma.article.findUnique({
      where: { id: req.params.id },
      select: { id: true, likes: true },
    });
    if (!article) throw new HttpError(404, 'Artikel tidak ditemukan.');

    const deviceId = String(req.query.device_id ?? req.query.deviceId ?? '').trim();
    let isLiked = false;

    if (deviceId) {
      const like = await prisma.articleLike.findUnique({
        where: { articleId_deviceId: { articleId: article.id, deviceId } },
        select: { id: true },
      });
      isLiked = !!like;
    }

    res.json({ likes: article.likes, isLiked });
  })
);

/** POST /api/articles/:id/likes  body: { device_id } */
articlesRouter.post(
  '/articles/:id/likes',
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const deviceId = String(body.deviceId ?? '').trim();
    if (!deviceId) throw new HttpError(400, 'device_id wajib diisi.');

    const likes = await prisma.$transaction(async (tx) => {
      const article = await tx.article.findUnique({ where: { id: req.params.id } });
      if (!article) throw new HttpError(404, 'Artikel tidak ditemukan.');

      const existing = await tx.articleLike.findUnique({
        where: { articleId_deviceId: { articleId: article.id, deviceId } },
      });

      if (existing) return article.likes;

      await tx.articleLike.create({
        data: { articleId: article.id, deviceId },
      });
      const updated = await tx.article.update({
        where: { id: article.id },
        data: { likes: { increment: 1 } },
      });
      return updated.likes;
    });

    res.json({ likes, isLiked: true });
  })
);

/** DELETE /api/articles/:id/likes  body/query: { device_id } */
articlesRouter.delete(
  '/articles/:id/likes',
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const deviceId = String(body.deviceId ?? req.query.device_id ?? req.query.deviceId ?? '').trim();
    if (!deviceId) throw new HttpError(400, 'device_id wajib diisi.');

    const likes = await prisma.$transaction(async (tx) => {
      const article = await tx.article.findUnique({ where: { id: req.params.id } });
      if (!article) throw new HttpError(404, 'Artikel tidak ditemukan.');

      const existing = await tx.articleLike.findUnique({
        where: { articleId_deviceId: { articleId: article.id, deviceId } },
      });

      if (!existing) return article.likes;

      await tx.articleLike.delete({ where: { id: existing.id } });
      const updated = await tx.article.update({
        where: { id: article.id },
        data: { likes: { decrement: article.likes > 0 ? 1 : 0 } },
      });
      return updated.likes;
    });

    res.json({ likes, isLiked: false });
  })
);

/* ============================================================
 * PROGRAMS
 * ============================================================ */

/** GET /api/programs?status=published|draft|archived|all */
articlesRouter.get(
  '/programs',
  asyncHandler(async (req, res) => {
    const rawStatus = String(req.query.status ?? 'published').toLowerCase();
    const status = ['draft', 'published', 'archived', 'all'].includes(rawStatus) ? rawStatus : 'published';

    if (status !== 'published') {
      const admin = req.admin;
      const allowed = admin ? await hasPermission(admin, 'programs', 'read') : false;
      if (!allowed) {
        throw new HttpError(401, 'Silakan login untuk melihat program non-publik.');
      }
    }

    const where: Prisma.ProgramWhereInput =
      status === 'all'
        ? {}
        : status === 'published'
          ? { status: 'published', publishedAt: { lte: new Date() } }
          : { status };

    const rows = await prisma.program.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.json(rows.map(snakeKeys));
  })
);

/** POST /api/programs */
articlesRouter.post(
  '/programs',
  requireAuth,
  requirePermission('programs', 'create'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) throw new HttpError(400, 'Nama program wajib diisi.');

    const publishedAt = parseOptionalDate(body.publishedAt);

    const created = await prisma.program.create({
      data: {
        id: body.id ? String(body.id) : crypto.randomUUID(),
        name,
        slug: String(body.slug || name.toLowerCase().replace(/\s+/g, '-')),
        tagline: String(body.tagline ?? ''),
        desc: String(body.desc ?? ''),
        prospects: body.prospects ?? undefined,
        skills: body.skills ?? undefined,
        features: body.features ?? undefined,
        color: body.color != null ? String(body.color) : '#0057C2',
        lightBg: body.lightBg != null ? String(body.lightBg) : 'bg-blue-50',
        iconName: body.iconName != null ? String(body.iconName) : 'Monitor',
        imgUrl: body.imgUrl != null ? String(body.imgUrl) : '',
        status: normalizeStatus(body.status),
        publishedAt: publishedAt ?? new Date(),
        customFields: body.customFields ?? undefined,
      },
    });

    res.status(201).json(snakeKeys(created));
  })
);

/** PUT /api/programs/:id */
articlesRouter.put(
  '/programs/:id',
  requireAuth,
  requirePermission('programs', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const data: Prisma.ProgramUpdateInput = {};

    if ('name' in body) data.name = String(body.name ?? '').trim() || 'Tanpa Nama';
    if ('slug' in body) data.slug = String(body.slug ?? '');
    if ('tagline' in body) data.tagline = String(body.tagline ?? '');
    if ('desc' in body) data.desc = String(body.desc ?? '');
    if ('prospects' in body) data.prospects = body.prospects ?? Prisma.JsonNull;
    if ('skills' in body) data.skills = body.skills ?? Prisma.JsonNull;
    if ('features' in body) data.features = body.features ?? Prisma.JsonNull;
    if ('color' in body) data.color = body.color != null ? String(body.color) : null;
    if ('lightBg' in body) data.lightBg = body.lightBg != null ? String(body.lightBg) : null;
    if ('iconName' in body) data.iconName = body.iconName != null ? String(body.iconName) : null;
    if ('imgUrl' in body) data.imgUrl = body.imgUrl != null ? String(body.imgUrl) : null;
    if ('status' in body) data.status = normalizeStatus(body.status);
    if ('publishedAt' in body) {
      const publishedAt = parseOptionalDate(body.publishedAt);
      if (publishedAt) data.publishedAt = publishedAt;
    }
    if ('customFields' in body) {
      data.customFields = body.customFields === null ? Prisma.JsonNull : body.customFields;
    }

    const updated = await prisma.program.update({
      where: { id: req.params.id },
      data,
    });

    res.json(snakeKeys(updated));
  })
);

/** DELETE /api/programs/:id */
articlesRouter.delete(
  '/programs/:id',
  requireAuth,
  requirePermission('programs', 'delete'),
  asyncHandler(async (req, res) => {
    await prisma.program.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * FAQS (public read)
 * ============================================================ */

/** GET /api/faqs */
articlesRouter.get(
  '/faqs',
  asyncHandler(async (_req, res) => {
    const rows = await prisma.faq.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(rows.map(snakeKeys));
  })
);

/* ============================================================
 * NEWSLETTER
 * ============================================================ */

/** POST /api/newsletter  body: { email } */
articlesRouter.post(
  '/newsletter',
  asyncHandler(async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(400, 'Alamat email tidak valid.');
    }

    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing) {
      throw new HttpError(409, 'Email ini sudah terdaftar.');
    }

    await prisma.newsletterSubscriber.create({ data: { email } });
    res.status(201).json({ success: true, message: 'Berhasil berlangganan newsletter.' });
  })
);
