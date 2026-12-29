import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { asyncHandler, camelizeShallow, HttpError, snakeKeys } from '../lib/http';
import { requireAnyPermission, requireAuth, type Action } from '../lib/auth';

export const contentRouter = Router();

interface SingletonDef {
  path: string;
  model: any;
  fields: string[];
  jsonFields: string[];
  permissions: Array<[string, Action]>;
}

const SINGLETONS: SingletonDef[] = [
  {
    path: '/hero-content',
    model: prisma.heroContent,
    fields: [
      'badgeText',
      'titleLine1',
      'titleLine2',
      'description',
      'ctaText',
      'secondaryCtaText',
      'accreditationGrade',
      'accreditationLabel',
      'bgImageUrl',
      'floatingBadges',
      'systemNotice',
    ],
    jsonFields: ['floatingBadges'],
    permissions: [['site_settings', 'update']],
  },
  {
    path: '/school-profile',
    model: prisma.schoolProfile,
    fields: [
      'badgeText',
      'title',
      'paragraphs',
      'imageUrl',
      'stats',
      'benefits',
      'videoProfileUrl',
      'moreInfoButtonText',
      'videoButtonText',
    ],
    jsonFields: ['paragraphs', 'stats', 'benefits'],
    permissions: [['site_settings', 'update']],
  },
  {
    path: '/spmb-content',
    model: prisma.spmbContent,
    fields: [
      'badgeText',
      'title',
      'targetYear',
      'officialRegistrationUrl',
      'freeRegistrationLabel',
      'freeRegistrationValue',
      'description',
      'scheduleTitle',
      'schedules',
      'qrLabel',
      'qrSublabel',
      'qrValue',
      'requirementsTitle',
      'requirementsSubtitle',
      'documents',
      'checkStatusLabel',
      'checkStatusNotice',
    ],
    jsonFields: ['schedules', 'documents'],
    permissions: [
      ['programs', 'update'],
      ['site_settings', 'update'],
    ],
  },
  {
    path: '/news-content',
    model: prisma.newsContent,
    fields: [
      'badgeText',
      'title',
      'description',
      'newsletterTitle',
      'newsletterDescription',
      'newsletterPlaceholder',
      'newsletterCta',
      'newsletterSuccessMessage',
    ],
    jsonFields: [],
    permissions: [['site_settings', 'update']],
  },
  {
    path: '/contact-content',
    model: prisma.contactContent,
    fields: ['title', 'address', 'phone', 'email', 'socials'],
    jsonFields: ['socials'],
    permissions: [['site_settings', 'update']],
  },
];

function buildSingletonData(def: SingletonDef, rawBody: unknown): Record<string, any> {
  const body = camelizeShallow(rawBody);
  const data: Record<string, any> = {};

  for (const field of def.fields) {
    if (!(field in body) || body[field] === undefined) continue;
    let value = body[field];
    if (value === null) {
      if (def.jsonFields.includes(field)) {
        value = Prisma.JsonNull;
      } else {
        value = null;
      }
    }
    data[field] = value;
  }
  return data;
}

for (const def of SINGLETONS) {
  // GET singleton (publik)
  contentRouter.get(
    def.path,
    asyncHandler(async (_req, res) => {
      const row = await def.model.findFirst({ orderBy: { createdAt: 'asc' } });
      res.json(row ? snakeKeys(row) : null);
    })
  );

  // PUT / upsert singleton (admin, sesuai izin)
  contentRouter.put(
    def.path,
    requireAuth,
    requireAnyPermission(def.permissions),
    asyncHandler(async (req, res) => {
      const data = buildSingletonData(def, req.body);
      const existing = await def.model.findFirst({ orderBy: { createdAt: 'asc' } });

      if (existing) {
        const updated = Object.keys(data).length
          ? await def.model.update({ where: { id: existing.id }, data })
          : existing;
        res.json(snakeKeys(updated));
        return;
      }

      if (Object.keys(data).length === 0) {
        throw new HttpError(400, 'Tidak ada data yang dikirim.');
      }

      const created = await def.model.create({ data });
      res.status(201).json(snakeKeys(created));
    })
  );
}

/* ============================ SITE SETTINGS ============================ */

/** GET /api/site-settings */
contentRouter.get(
  '/site-settings',
  asyncHandler(async (_req, res) => {
    const rows = await prisma.siteSetting.findMany({ orderBy: { createdAt: 'asc' } });
    res.json(rows.map(snakeKeys));
  })
);

/** PUT /api/site-settings/:key */
contentRouter.put(
  '/site-settings/:key',
  requireAuth,
  requireAnyPermission([['site_settings', 'update']]),
  asyncHandler(async (req, res) => {
    const key = req.params.key;
    if (!req.body || !('value' in req.body)) {
      throw new HttpError(400, 'Nilai pengaturan wajib dikirim.');
    }

    const existing = await prisma.siteSetting.findUnique({ where: { key } });
    if (!existing) {
      throw new HttpError(404, `Pengaturan "${key}" tidak ditemukan.`);
    }

    const value = req.body.value === null ? Prisma.JsonNull : req.body.value;
    const updated = await prisma.siteSetting.update({
      where: { key },
      data: { value },
    });
    res.json(snakeKeys(updated));
  })
);

/* ============================ DASHBOARD STATS ============================ */

/** GET /api/dashboard/stats */
contentRouter.get(
  '/dashboard/stats',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const [articles, programs, subscribers] = await Promise.all([
      prisma.article.count(),
      prisma.program.count(),
      prisma.newsletterSubscriber.count(),
    ]);

    res.json({ articles, programs, subscribers });
  })
);
