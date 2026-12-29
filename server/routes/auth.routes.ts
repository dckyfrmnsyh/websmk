import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { asyncHandler, HttpError } from '../lib/http';
import { getPermissionsForRole, requireAuth, signToken } from '../lib/auth';

export const authRouter = Router();

/** POST /api/auth/login */
authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const emailInput = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!emailInput || !password) {
      throw new HttpError(400, 'Email dan password wajib diisi.');
    }

    const admin = await prisma.adminUser.findUnique({
      where: { email: emailInput },
      include: { role: true },
    });

    if (!admin) {
      throw new HttpError(401, 'Email atau password salah.');
    }

    const passwordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordValid) {
      throw new HttpError(401, 'Email atau password salah.');
    }

    const token = signToken({ id: admin.id, email: admin.email });
    const permissions = await getPermissionsForRole(admin.roleId, admin.role.roleName);

    res.json({
      token,
      user: {
        id: admin.id,
        email: admin.email,
        full_name: admin.fullName,
        role: admin.role.roleName,
        role_id: admin.roleId,
      },
      permissions,
    });
  })
);

/** GET /api/auth/me */
authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const admin = req.admin!;
    const permissions = await getPermissionsForRole(admin.roleId, admin.roleName);

    res.json({
      user: {
        id: admin.id,
        email: admin.email,
        full_name: admin.fullName,
        role: admin.roleName,
        role_id: admin.roleId,
      },
      permissions,
    });
  })
);
