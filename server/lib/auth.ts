import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma';
import { HttpError } from './http';

export const RESOURCES = [
  'articles',
  'programs',
  'menu_items',
  'site_settings',
  'page_sections',
  'custom_fields',
  'roles',
  'admin_users',
] as const;

export type Resource = (typeof RESOURCES)[number];

export const ACTIONS = ['create', 'read', 'update', 'delete'] as const;
export type Action = (typeof ACTIONS)[number];

export type UserPermissions = Record<Resource, Record<Action, boolean>>;

export interface AdminContext {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  roleId: string;
  roleName: string;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminContext;
    }
  }
}

const DEV_SECRET = 'smkn1-tana-tidung-dev-secret-ganti-di-produksi';

function getJwtSecret(): string {
  return process.env.JWT_SECRET || DEV_SECRET;
}

export function signToken(admin: { id: string; email: string }): string {
  return jwt.sign({ sub: admin.id, email: admin.email }, getJwtSecret(), {
    expiresIn: '7d',
  });
}

export function emptyPermissions(): UserPermissions {
  const perms = {} as UserPermissions;
  for (const resource of RESOURCES) {
    perms[resource] = { create: false, read: false, update: false, delete: false };
  }
  return perms;
}

export function fullPermissions(): UserPermissions {
  const perms = {} as UserPermissions;
  for (const resource of RESOURCES) {
    perms[resource] = { create: true, read: true, update: true, delete: true };
  }
  return perms;
}

/** Bangun peta izin (resource -> action -> allowed) untuk sebuah role. */
export async function getPermissionsForRole(roleId: string, roleName: string): Promise<UserPermissions> {
  if (roleName === 'super_admin') return fullPermissions();

  const perms = emptyPermissions();
  const rows = await prisma.adminPermission.findMany({ where: { roleId } });

  for (const row of rows) {
    if ((RESOURCES as readonly string[]).includes(row.resource) && (ACTIONS as readonly string[]).includes(row.action)) {
      perms[row.resource as Resource][row.action as Action] = row.allowed;
    }
  }
  return perms;
}

export async function loadAdminFromToken(token: string): Promise<AdminContext | null> {
  try {
    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    if (!payload?.sub) return null;

    const admin = await prisma.adminUser.findUnique({
      where: { id: String(payload.sub) },
      include: { role: true },
    });
    if (!admin) return null;

    return {
      id: admin.id,
      userId: admin.userId,
      email: admin.email,
      fullName: admin.fullName,
      roleId: admin.roleId,
      roleName: admin.role.roleName,
    };
  } catch {
    return null;
  }
}

/** Middleware opsional: isi req.admin bila token valid, lanjut tanpa error bila tidak. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.admin) {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      const admin = await loadAdminFromToken(header.slice(7).trim());
      if (admin) req.admin = admin;
    }
  }
  next();
}

/** Middleware wajib login. */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.admin) {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      const admin = await loadAdminFromToken(header.slice(7).trim());
      if (admin) req.admin = admin;
    }
  }

  if (!req.admin) {
    res.status(401).json({ error: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.' });
    return;
  }
  next();
}

export async function hasPermission(admin: AdminContext, resource: string, action: string): Promise<boolean> {
  if (admin.roleName === 'super_admin') return true;

  const perm = await prisma.adminPermission.findUnique({
    where: {
      unique_role_resource_action: { roleId: admin.roleId, resource, action },
    },
  });
  return perm?.allowed === true;
}

/** Middleware: pastikan admin memiliki izin resource + action tertentu. */
export function requirePermission(resource: string, action: Action) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.admin) {
      res.status(401).json({ error: 'Anda harus login terlebih dahulu.' });
      return;
    }

    try {
      const allowed = await hasPermission(req.admin, resource, action);
      if (!allowed) {
        res.status(403).json({
          error: `Anda tidak memiliki izin "${action}" pada modul "${resource}".`,
        });
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

/** Middleware: izinkan bila salah satu pasangan resource+action terpenuhi. */
export function requireAnyPermission(pairs: Array<[string, Action]>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.admin) {
      res.status(401).json({ error: 'Anda harus login terlebih dahulu.' });
      return;
    }

    try {
      for (const [resource, action] of pairs) {
        if (await hasPermission(req.admin, resource, action)) {
          next();
          return;
        }
      }
      res.status(403).json({ error: 'Anda tidak memiliki izin untuk melakukan aksi ini.' });
    } catch (err) {
      next(err);
    }
  };
}

export function assertAdmin(req: Request): AdminContext {
  if (!req.admin) throw new HttpError(401, 'Anda harus login terlebih dahulu.');
  return req.admin;
}
