/**
 * Membuat akun admin baru dari command line.
 *
 * Contoh:
 *   npm run admin:create -- editor@smkn1.sch.id rahasia123 "Guru Editor" content_editor
 *
 * Role yang tersedia: super_admin | content_editor (default: content_editor)
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../server/lib/prisma';
import { ensureBaseRoles } from '../server/lib/seed';

async function main() {
  const [emailArg, password, fullNameArg, roleArg] = process.argv.slice(2);
  const email = (emailArg || '').trim().toLowerCase();
  const roleName = (roleArg || 'content_editor').trim();
  const fullName = (fullNameArg || email).trim();

  if (!email || !password) {
    console.error('Penggunaan: npm run admin:create -- <email> <password> "<Nama Lengkap>" [role]');
    process.exitCode = 1;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Format email tidak valid.');
    process.exitCode = 1;
    return;
  }
  if (password.length < 6) {
    console.error('Password minimal 6 karakter.');
    process.exitCode = 1;
    return;
  }

  await ensureBaseRoles();

  const role = await prisma.adminRole.findUnique({ where: { roleName } });
  if (!role) {
    console.error(`Role "${roleName}" tidak ditemukan. Gunakan super_admin atau content_editor.`);
    process.exitCode = 1;
    return;
  }

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    console.error(`Email "${email}" sudah terdaftar sebagai admin.`);
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.adminUser.create({
    data: {
      userId: crypto.randomUUID(),
      email,
      passwordHash,
      fullName,
      roleId: role.id,
    },
  });

  console.log(`✅ Akun admin "${email}" (${role.roleName}) berhasil dibuat.`);
}

main()
  .catch((err) => {
    console.error('Gagal membuat akun admin:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
