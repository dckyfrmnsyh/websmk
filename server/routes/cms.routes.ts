import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { UPLOADS_DIR } from '../lib/paths';
import {
  asyncHandler,
  camelizeShallow,
  HttpError,
  snakeKeys,
  toBool,
  toInt,
} from '../lib/http';
import {
  ACTIONS,
  hasPermission,
  requireAuth,
  requirePermission,
  type Action,
} from '../lib/auth';

export const cmsRouter = Router();

/* ============================================================
 * MENU ITEMS
 * ============================================================ */

/** GET /api/menu-items — publik hanya item visible; admin dengan izin read melihat semua */
cmsRouter.get(
  '/menu-items',
  asyncHandler(async (req, res) => {
    const showAll = req.admin ? await hasPermission(req.admin, 'menu_items', 'read') : false;
    const rows = await prisma.menuItem.findMany({
      where: showAll ? {} : { isVisible: true },
      orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(rows.map(snakeKeys));
  })
);

/** PUT /api/menu-items/reorder  body: { items: [{ id, order_index }] } */
cmsRouter.put(
  '/menu-items/reorder',
  requireAuth,
  requirePermission('menu_items', 'update'),
  asyncHandler(async (req, res) => {
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (rawItems.length === 0) throw new HttpError(400, 'Daftar menu kosong.');

    const updates = rawItems
      .filter((item: any) => item && item.id)
      .map((item: any) =>
        prisma.menuItem.update({
          where: { id: String(item.id) },
          data: { orderIndex: toInt(item.order_index ?? item.orderIndex, 0) },
        })
      );

    await prisma.$transaction(updates);
    res.json({ success: true });
  })
);

/** POST /api/menu-items */
cmsRouter.post(
  '/menu-items',
  requireAuth,
  requirePermission('menu_items', 'create'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const label = typeof body.label === 'string' ? body.label.trim() : '';
    const url = typeof body.url === 'string' ? body.url.trim() : '';
    if (!label) throw new HttpError(400, 'Label menu wajib diisi.');
    if (!url) throw new HttpError(400, 'URL menu wajib diisi.');

    const parentId = body.parentId ? String(body.parentId) : null;
    if (parentId) {
      const parent = await prisma.menuItem.findUnique({ where: { id: parentId } });
      if (!parent) throw new HttpError(400, 'Menu induk tidak ditemukan.');
    }

    const created = await prisma.menuItem.create({
      data: {
        id: body.id ? String(body.id) : crypto.randomUUID(),
        label,
        url,
        icon: body.icon ? String(body.icon) : null,
        parentId,
        orderIndex: toInt(body.orderIndex, 0),
        isVisible: toBool(body.isVisible, true),
        openInNewTab: toBool(body.openInNewTab, false),
      },
    });

    res.status(201).json(snakeKeys(created));
  })
);

/** PUT /api/menu-items/:id */
cmsRouter.put(
  '/menu-items/:id',
  requireAuth,
  requirePermission('menu_items', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const existing = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new HttpError(404, 'Menu tidak ditemukan.');

    const data: Prisma.MenuItemUncheckedUpdateInput = {};

    if ('label' in body) data.label = String(body.label ?? '').trim() || existing.label;
    if ('url' in body) data.url = String(body.url ?? '').trim();
    if ('icon' in body) data.icon = body.icon ? String(body.icon) : null;
    if ('parentId' in body) {
      const parentId = body.parentId ? String(body.parentId) : null;
      if (parentId === existing.id) throw new HttpError(400, 'Menu tidak dapat menjadi induk dirinya sendiri.');
      if (parentId) {
        const parent = await prisma.menuItem.findUnique({ where: { id: parentId } });
        if (!parent) throw new HttpError(400, 'Menu induk tidak ditemukan.');
      }
      data.parentId = parentId;
    }
    if ('orderIndex' in body) data.orderIndex = toInt(body.orderIndex, existing.orderIndex);
    if ('isVisible' in body) data.isVisible = toBool(body.isVisible, existing.isVisible);
    if ('openInNewTab' in body) data.openInNewTab = toBool(body.openInNewTab, existing.openInNewTab);

    const updated = await prisma.menuItem.update({
      where: { id: req.params.id },
      data,
    });

    res.json(snakeKeys(updated));
  })
);

/** DELETE /api/menu-items/:id */
cmsRouter.delete(
  '/menu-items/:id',
  requireAuth,
  requirePermission('menu_items', 'delete'),
  asyncHandler(async (req, res) => {
    await prisma.menuItem.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * PAGE SECTIONS (PAGE BUILDER)
 * ============================================================ */

/** GET /api/page-sections?publicOnly=true|false */
cmsRouter.get(
  '/page-sections',
  asyncHandler(async (req, res) => {
    const publicOnly = String(req.query.publicOnly ?? '').toLowerCase() === 'true';
    const canReadAll = req.admin ? await hasPermission(req.admin, 'page_sections', 'read') : false;
    const showAll = !publicOnly && canReadAll;

    const rows = await prisma.pageSection.findMany({
      where: showAll ? {} : { isVisible: true },
      orderBy: { orderIndex: 'asc' },
    });

    res.json(rows.map(snakeKeys));
  })
);

/** PUT /api/page-sections/layout  body: { sections: [{ id, order_index, is_visible }] } */
cmsRouter.put(
  '/page-sections/layout',
  requireAuth,
  requirePermission('page_sections', 'update'),
  asyncHandler(async (req, res) => {
    const rawSections = Array.isArray(req.body?.sections) ? req.body.sections : [];
    if (rawSections.length === 0) throw new HttpError(400, 'Daftar section kosong.');

    const updates = rawSections
      .filter((sec: any) => sec && sec.id)
      .map((sec: any, index: number) =>
        prisma.pageSection.update({
          where: { id: String(sec.id) },
          data: {
            orderIndex: toInt(sec.order_index ?? sec.orderIndex, index + 1),
            ...(sec.is_visible !== undefined || sec.isVisible !== undefined
              ? { isVisible: toBool(sec.is_visible ?? sec.isVisible, true) }
              : {}),
          },
        })
      );

    await prisma.$transaction(updates);
    res.json({ success: true });
  })
);

/** POST /api/page-sections */
cmsRouter.post(
  '/page-sections',
  requireAuth,
  requirePermission('page_sections', 'create'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const sectionType = typeof body.sectionType === 'string' ? body.sectionType.trim() : '';
    if (!sectionType) throw new HttpError(400, 'section_type wajib diisi.');

    const created = await prisma.pageSection.create({
      data: {
        id: body.id ? String(body.id) : crypto.randomUUID(),
        sectionType,
        orderIndex: toInt(body.orderIndex, 0),
        isVisible: toBool(body.isVisible, true),
        config: body.config && typeof body.config === 'object' ? body.config : {},
      },
    });
    res.status(201).json(snakeKeys(created));
  })
);

/** PUT /api/page-sections/:id */
cmsRouter.put(
  '/page-sections/:id',
  requireAuth,
  requirePermission('page_sections', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const data: Prisma.PageSectionUpdateInput = {};

    if ('config' in body) {
      data.config = body.config && typeof body.config === 'object' ? body.config : {};
    }
    if ('isVisible' in body) data.isVisible = toBool(body.isVisible, true);
    if ('orderIndex' in body) data.orderIndex = toInt(body.orderIndex, 0);

    const updated = await prisma.pageSection.update({
      where: { id: req.params.id },
      data,
    });
    res.json(snakeKeys(updated));
  })
);

/** DELETE /api/page-sections/:id */
cmsRouter.delete(
  '/page-sections/:id',
  requireAuth,
  requirePermission('page_sections', 'delete'),
  asyncHandler(async (req, res) => {
    await prisma.pageSection.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * CUSTOM FIELD DEFINITIONS
 * ============================================================ */

/** GET /api/custom-fields?table_name=programs|articles */
cmsRouter.get(
  '/custom-fields',
  asyncHandler(async (req, res) => {
    const tableName = String(req.query.table_name ?? req.query.tableName ?? '').trim();
    const rows = await prisma.customFieldDefinition.findMany({
      where: tableName ? { tableName } : {},
      orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(rows.map(snakeKeys));
  })
);

/** POST /api/custom-fields */
cmsRouter.post(
  '/custom-fields',
  requireAuth,
  requirePermission('custom_fields', 'create'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const tableName = String(body.tableName ?? '').trim();
    const fieldKey = String(body.fieldKey ?? '').trim();

    if (!tableName) throw new HttpError(400, 'Nama tabel wajib diisi.');
    if (!/^[a-z0-9_]+$/.test(fieldKey)) {
      throw new HttpError(400, 'Field key hanya boleh berisi huruf kecil, angka, dan underscore.');
    }
    if (!body.label) throw new HttpError(400, 'Label field wajib diisi.');

    const options = Array.isArray(body.options) ? body.options : null;

    const created = await prisma.customFieldDefinition.create({
      data: {
        id: body.id ? String(body.id) : crypto.randomUUID(),
        tableName,
        fieldKey,
        label: String(body.label),
        fieldType: String(body.fieldType || 'text'),
        options: options ?? Prisma.JsonNull,
        orderIndex: toInt(body.orderIndex, 0),
        isRequired: toBool(body.isRequired, false),
      },
    });

    res.status(201).json(snakeKeys(created));
  })
);

/** PUT /api/custom-fields/:id */
cmsRouter.put(
  '/custom-fields/:id',
  requireAuth,
  requirePermission('custom_fields', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const data: Prisma.CustomFieldDefinitionUpdateInput = {};

    if ('tableName' in body && body.tableName) data.tableName = String(body.tableName);
    if ('fieldKey' in body && body.fieldKey) data.fieldKey = String(body.fieldKey);
    if ('label' in body) data.label = String(body.label ?? '');
    if ('fieldType' in body && body.fieldType) data.fieldType = String(body.fieldType);
    if ('options' in body) {
      data.options = Array.isArray(body.options) ? body.options : Prisma.JsonNull;
    }
    if ('orderIndex' in body) data.orderIndex = toInt(body.orderIndex, 0);
    if ('isRequired' in body) data.isRequired = toBool(body.isRequired, false);

    const updated = await prisma.customFieldDefinition.update({
      where: { id: req.params.id },
      data,
    });
    res.json(snakeKeys(updated));
  })
);

/** DELETE /api/custom-fields/:id */
cmsRouter.delete(
  '/custom-fields/:id',
  requireAuth,
  requirePermission('custom_fields', 'delete'),
  asyncHandler(async (req, res) => {
    await prisma.customFieldDefinition.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * MEDIA LIBRARY
 * ============================================================ */

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

const mediaUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeExt = ALLOWED_IMAGE_EXTS.includes(ext) ? ext : '.png';
      cb(null, `${Date.now()}_${crypto.randomBytes(4).toString('hex')}${safeExt}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      cb(new HttpError(400, 'Format file tidak didukung. Hanya file gambar (jpg, png, webp) yang diperbolehkan.'));
      return;
    }
    cb(null, true);
  },
});

/** GET /api/media */
cmsRouter.get(
  '/media',
  requireAuth,
  requirePermission('articles', 'read'),
  asyncHandler(async (_req, res) => {
    const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(rows.map(snakeKeys));
  })
);

/** POST /api/media (multipart/form-data, field "file") */
cmsRouter.post(
  '/media',
  requireAuth,
  requirePermission('articles', 'create'),
  mediaUpload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Tidak ada file yang diunggah.');

    const altTextRaw = req.body?.alt_text ?? req.body?.altText;
    const altText = typeof altTextRaw === 'string' && altTextRaw.trim() ? altTextRaw.trim() : null;

    const created = await prisma.mediaAsset.create({
      data: {
        fileName: req.file.originalname,
        storagePath: `uploads/${req.file.filename}`,
        publicUrl: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSizeKb: Math.max(1, Math.round(req.file.size / 1024)),
        altText,
        uploadedBy: req.admin!.id,
      },
    });

    res.status(201).json(snakeKeys(created));
  })
);

/** DELETE /api/media/:id */
cmsRouter.delete(
  '/media/:id',
  requireAuth,
  requirePermission('articles', 'delete'),
  asyncHandler(async (req, res) => {
    const asset = await prisma.mediaAsset.findUnique({ where: { id: req.params.id } });
    if (!asset) throw new HttpError(404, 'Media tidak ditemukan.');

    // Hapus file fisik (best effort)
    try {
      const filePath = path.join(UPLOADS_DIR, path.basename(asset.storagePath));
      if (fs.existsSync(filePath)) await fs.promises.unlink(filePath);
    } catch (err) {
      console.warn('[media] Gagal menghapus file fisik:', err);
    }

    await prisma.mediaAsset.delete({ where: { id: asset.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * RBAC (ROLES, PERMISSIONS, ADMIN USERS)
 * ============================================================ */

function serializeAdminUser(user: any) {
  return {
    id: user.id,
    user_id: user.userId,
    email: user.email,
    full_name: user.fullName,
    role_id: user.roleId,
    created_at: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
    updated_at: user.updatedAt instanceof Date ? user.updatedAt.toISOString() : user.updatedAt,
    admin_roles: user.role
      ? {
          id: user.role.id,
          role_name: user.role.roleName,
          description: user.role.description,
        }
      : null,
  };
}

/** GET /api/admin/rbac */
cmsRouter.get(
  '/admin/rbac',
  requireAuth,
  requirePermission('roles', 'read'),
  asyncHandler(async (_req, res) => {
    const [roles, permissions, users] = await Promise.all([
      prisma.adminRole.findMany({ orderBy: { roleName: 'asc' } }),
      prisma.adminPermission.findMany(),
      prisma.adminUser.findMany({ include: { role: true }, orderBy: { createdAt: 'desc' } }),
    ]);

    res.json({
      roles: roles.map(snakeKeys),
      permissions: permissions.map(snakeKeys),
      adminUsers: users.map(serializeAdminUser),
    });
  })
);

/** PUT /api/admin/permissions  body: { role_id, resource, action, allowed } */
cmsRouter.put(
  '/admin/permissions',
  requireAuth,
  requirePermission('roles', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const roleId = String(body.roleId ?? '');
    const resource = String(body.resource ?? '');
    const action = String(body.action ?? '') as Action;
    const allowed = toBool(body.allowed, false);

    if (!roleId || !resource || !ACTIONS.includes(action)) {
      throw new HttpError(400, 'Data izin tidak lengkap.');
    }

    const role = await prisma.adminRole.findUnique({ where: { id: roleId } });
    if (!role) throw new HttpError(404, 'Role tidak ditemukan.');
    if (role.roleName === 'super_admin') {
      throw new HttpError(400, 'Role super_admin memiliki izin mutlak yang tidak dapat dinonaktifkan.');
    }

    const saved = await prisma.adminPermission.upsert({
      where: {
        unique_role_resource_action: { roleId, resource, action },
      },
      update: { allowed },
      create: { roleId, resource, action, allowed },
    });

    res.json(snakeKeys(saved));
  })
);

/** PUT /api/admin/users/:id/role  body: { role_id } */
cmsRouter.put(
  '/admin/users/:id/role',
  requireAuth,
  requirePermission('admin_users', 'update'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const roleId = String(body.roleId ?? '');
    if (!roleId) throw new HttpError(400, 'Role wajib dipilih.');

    const [target, newRole] = await Promise.all([
      prisma.adminUser.findUnique({ where: { id: req.params.id }, include: { role: true } }),
      prisma.adminRole.findUnique({ where: { id: roleId } }),
    ]);

    if (!target) throw new HttpError(404, 'Pengguna admin tidak ditemukan.');
    if (!newRole) throw new HttpError(404, 'Role tidak ditemukan.');

    if (target.role.roleName === 'super_admin' && newRole.roleName !== 'super_admin') {
      const superAdminCount = await prisma.adminUser.count({
        where: { role: { roleName: 'super_admin' } },
      });
      if (superAdminCount <= 1) {
        throw new HttpError(400, 'Tidak dapat menurunkan role super_admin terakhir.');
      }
    }

    const updated = await prisma.adminUser.update({
      where: { id: target.id },
      data: { roleId: newRole.id },
      include: { role: true },
    });

    res.json(serializeAdminUser(updated));
  })
);

/** POST /api/admin/users  body: { email, password, full_name, role_id } */
cmsRouter.post(
  '/admin/users',
  requireAuth,
  requirePermission('admin_users', 'create'),
  asyncHandler(async (req, res) => {
    const body = camelizeShallow(req.body);
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const fullName = String(body.fullName ?? '').trim() || email;
    const roleId = String(body.roleId ?? '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(400, 'Alamat email tidak valid.');
    }
    if (password.length < 6) {
      throw new HttpError(400, 'Password minimal 6 karakter.');
    }

    const role = await prisma.adminRole.findUnique({ where: { id: roleId } });
    if (!role) throw new HttpError(400, 'Role tidak ditemukan.');

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) throw new HttpError(409, 'Email sudah terdaftar sebagai admin.');

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.adminUser.create({
      data: {
        userId: crypto.randomUUID(),
        email,
        passwordHash,
        fullName,
        roleId: role.id,
      },
      include: { role: true },
    });

    res.status(201).json(serializeAdminUser(created));
  })
);

/** DELETE /api/admin/users/:id */
cmsRouter.delete(
  '/admin/users/:id',
  requireAuth,
  requirePermission('admin_users', 'delete'),
  asyncHandler(async (req, res) => {
    const target = await prisma.adminUser.findUnique({
      where: { id: req.params.id },
      include: { role: true },
    });
    if (!target) throw new HttpError(404, 'Pengguna admin tidak ditemukan.');

    if (target.id === req.admin!.id) {
      throw new HttpError(400, 'Anda tidak dapat menghapus akun Anda sendiri.');
    }

    if (target.role.roleName === 'super_admin') {
      const superAdminCount = await prisma.adminUser.count({
        where: { role: { roleName: 'super_admin' } },
      });
      if (superAdminCount <= 1) {
        throw new HttpError(400, 'Tidak dapat menghapus super_admin terakhir.');
      }
    }

    await prisma.adminUser.delete({ where: { id: target.id } });
    res.json({ success: true });
  })
);

/* ============================================================
 * GENERIC CRUD (dipakai DynamicCRUDManager, mis. tabel FAQ)
 * ============================================================ */

const CRUD_RESOURCE: Record<string, string> = {
  faqs: 'articles',
};

/** GET /api/crud/:table?orderBy=created_at&order=asc */
cmsRouter.get(
  '/crud/:table',
  requireAuth,
  asyncHandler(async (req, res) => {
    const table = req.params.table;
    const resource = CRUD_RESOURCE[table];
    if (!resource) throw new HttpError(404, 'Tabel tidak dikenal.');
    if (!(await hasPermission(req.admin!, resource, 'read'))) {
      throw new HttpError(403, 'Anda tidak memiliki izin membaca data ini.');
    }

    if (table === 'faqs') {
      const orderByRaw = String(req.query.orderBy ?? 'created_at');
      const orderField = orderByRaw === 'id' || orderByRaw === 'q' ? orderByRaw : 'createdAt';
      const orderDir = String(req.query.order ?? 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';
      const rows = await prisma.faq.findMany({
        orderBy: { [orderField]: orderDir } as any,
      });
      res.json(rows.map(snakeKeys));
      return;
    }

    res.json([]);
  })
);

/** POST /api/crud/:table */
cmsRouter.post(
  '/crud/:table',
  requireAuth,
  asyncHandler(async (req, res) => {
    const table = req.params.table;
    const resource = CRUD_RESOURCE[table];
    if (!resource) throw new HttpError(404, 'Tabel tidak dikenal.');
    if (!(await hasPermission(req.admin!, resource, 'create'))) {
      throw new HttpError(403, 'Anda tidak memiliki izin menambah data.');
    }

    if (table === 'faqs') {
      const body = camelizeShallow(req.body);
      const q = typeof body.q === 'string' ? body.q.trim() : '';
      const a = typeof body.a === 'string' ? body.a.trim() : '';
      if (!q || !a) throw new HttpError(400, 'Pertanyaan dan jawaban wajib diisi.');

      const created = await prisma.faq.create({ data: { q, a } });
      res.status(201).json(snakeKeys(created));
      return;
    }

    throw new HttpError(404, 'Tabel tidak dikenal.');
  })
);

/** PUT /api/crud/:table/:id */
cmsRouter.put(
  '/crud/:table/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const table = req.params.table;
    const resource = CRUD_RESOURCE[table];
    if (!resource) throw new HttpError(404, 'Tabel tidak dikenal.');
    if (!(await hasPermission(req.admin!, resource, 'update'))) {
      throw new HttpError(403, 'Anda tidak memiliki izin mengubah data.');
    }

    if (table === 'faqs') {
      const body = camelizeShallow(req.body);
      const data: Prisma.FaqUpdateInput = {};
      if ('q' in body) data.q = String(body.q ?? '');
      if ('a' in body) data.a = String(body.a ?? '');

      const updated = await prisma.faq.update({ where: { id: req.params.id }, data });
      res.json(snakeKeys(updated));
      return;
    }

    throw new HttpError(404, 'Tabel tidak dikenal.');
  })
);

/** DELETE /api/crud/:table/:id */
cmsRouter.delete(
  '/crud/:table/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const table = req.params.table;
    const resource = CRUD_RESOURCE[table];
    if (!resource) throw new HttpError(404, 'Tabel tidak dikenal.');
    if (!(await hasPermission(req.admin!, resource, 'delete'))) {
      throw new HttpError(403, 'Anda tidak memiliki izin menghapus data.');
    }

    if (table === 'faqs') {
      await prisma.faq.delete({ where: { id: req.params.id } });
      res.json({ success: true });
      return;
    }

    throw new HttpError(404, 'Tabel tidak dikenal.');
  })
);
