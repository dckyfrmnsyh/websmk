import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

export const ROLE_SUPER_ADMIN = 'super_admin';
export const ROLE_CONTENT_EDITOR = 'content_editor';

/** Pastikan role dasar (super_admin & content_editor) beserta izin default tersedia. */
export async function ensureBaseRoles() {
  const superAdmin = await prisma.adminRole.upsert({
    where: { roleName: ROLE_SUPER_ADMIN },
    update: { description: 'Role dengan akses penuh ke semua modul sistem' },
    create: {
      roleName: ROLE_SUPER_ADMIN,
      description: 'Role dengan akses penuh ke semua modul sistem',
    },
  });

  const contentEditor = await prisma.adminRole.upsert({
    where: { roleName: ROLE_CONTENT_EDITOR },
    update: { description: 'Role untuk memelihara konten artikel dan program keahlian' },
    create: {
      roleName: ROLE_CONTENT_EDITOR,
      description: 'Role untuk memelihara konten artikel dan program keahlian',
    },
  });

  const editorPermissions: Array<{ resource: string; action: string; allowed: boolean }> = [
    { resource: 'articles', action: 'create', allowed: true },
    { resource: 'articles', action: 'read', allowed: true },
    { resource: 'articles', action: 'update', allowed: true },
    { resource: 'articles', action: 'delete', allowed: false },
    { resource: 'programs', action: 'create', allowed: true },
    { resource: 'programs', action: 'read', allowed: true },
    { resource: 'programs', action: 'update', allowed: true },
    { resource: 'programs', action: 'delete', allowed: false },
    { resource: 'menu_items', action: 'read', allowed: true },
  ];

  for (const perm of editorPermissions) {
    await prisma.adminPermission.upsert({
      where: {
        unique_role_resource_action: {
          roleId: contentEditor.id,
          resource: perm.resource,
          action: perm.action,
        },
      },
      update: { allowed: perm.allowed },
      create: {
        roleId: contentEditor.id,
        resource: perm.resource,
        action: perm.action,
        allowed: perm.allowed,
      },
    });
  }

  return { superAdmin, contentEditor };
}

/**
 * Buat akun admin awal jika tabel admin_users masih kosong.
 * Kredensial diambil dari env ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME.
 */
export async function ensureDefaultAdmin(): Promise<void> {
  const count = await prisma.adminUser.count();
  if (count > 0) return;

  const { superAdmin } = await ensureBaseRoles();

  const email = (process.env.ADMIN_EMAIL || 'admin@smkn1.sch.id').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const fullName = process.env.ADMIN_NAME || 'Super Admin';

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.create({
    data: {
      userId: crypto.randomUUID(),
      email,
      passwordHash,
      fullName,
      roleId: superAdmin.id,
    },
  });

  console.log(`[seed] Akun admin awal dibuat: ${email} (password: ${password})`);
}
