# websmk — Portal SMK Negeri 1 Tana Tidung

Website resmi **SMK Negeri 1 Tana Tidung** dengan halaman publik (beranda, profil, visi & misi, program keahlian, SPMB, berita & artikel, FAQ) dan **Admin CMS** untuk mengelola seluruh konten.

Sejak migrasi terakhir, seluruh data disimpan di **MySQL** (lokal memakai Laragon) dan diakses melalui **REST API Express + Prisma**. Supabase sudah tidak digunakan lagi.

## 🚀 Teknologi

| Bagian | Teknologi |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Lucide React, Motion |
| Backend API | Node.js, Express 4, Prisma ORM 6, MySQL 8 |
| Autentikasi | JWT (`jsonwebtoken`) + password hash (`bcryptjs`), RBAC (roles & permissions) |
| Upload media | `multer` → folder lokal `server/uploads/`, disajikan di `/uploads` |
| Validasi | TypeScript (`tsc --noEmit`) |

## 📂 Struktur Proyek

```text
/
├── prisma/
│   └── schema.prisma           # Skema database MySQL (18+ tabel)
├── server/
│   ├── index.ts                # Entry point Express API (port 8787)
│   ├── lib/                    # prisma client, JWT/auth, helper HTTP, seed, paths
│   ├── routes/                 # auth, content (singleton), articles/programs/faqs/newsletter, cms (menu, page sections, media, RBAC, generic CRUD)
│   └── uploads/                # File media hasil upload (tidak di-commit)
├── scripts/
│   ├── migrate-data.ts         # Seed / migrasi data awal (idempoten)
│   └── create-admin.ts         # Tambah akun admin via CLI
├── src/
│   ├── components/             # Komponen UI publik & admin
│   ├── data/cms.ts             # Data statis (fallback & sumber seed awal)
│   ├── hooks/                  # Semua hook memanggil REST API (src/lib/api.ts)
│   ├── lib/api.ts              # Wrapper fetch + token JWT + resolve URL aset
│   ├── pages/admin/            # Halaman Admin CMS
│   ├── types.ts
│   ├── App.tsx
│   └── main.tsx
├── sql/mysql_schema.sql       # Snapshot DDL MySQL, dibuat dari prisma/schema.prisma
├── sql/, supabase_*.sql, MIGRATE_TO_SUPABASE.md  # Arsip konfigurasi Supabase lama (tidak dipakai)
├── .env.example
├── package.json
└── vite.config.ts              # Proxy /api & /uploads → http://127.0.0.1:8787
```

## ⚙️ Persiapan & Menjalankan (Development)

### 1. Prasyarat

- **Node.js** 20+ (diuji dengan Node 24)
- **MySQL 8** — disarankan memakai **Laragon** (MySQL default: host `127.0.0.1`, port `3306`, user `root`, password kosong)

### 2. Install dependensi

```bash
npm install
```

### 3. Buat database MySQL

Pastikan MySQL (Laragon) sudah berjalan, lalu buat database `smkn1_tana_tidung`:

```sql
CREATE DATABASE IF NOT EXISTS smkn1_tana_tidung
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Bisa lewat phpMyAdmin/HeidiSQL Laragon, atau CLI (contoh path Laragon):

```powershell
& "D:\...\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysql.exe" -u root -h 127.0.0.1 -e "CREATE DATABASE IF NOT EXISTS smkn1_tana_tidung CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 4. Konfigurasi `.env`

Salin `.env.example` menjadi `.env`, lalu sesuaikan:

```env
DATABASE_URL="mysql://root@127.0.0.1:3306/smkn1_tana_tidung"
PORT=8787
JWT_SECRET="ganti-dengan-secret-acak-yang-panjang"
ADMIN_EMAIL="admin@smkn1.sch.id"
ADMIN_PASSWORD="admin123"
ADMIN_NAME="Super Admin"
# Opsional bila frontend & API beda origin:
# VITE_API_URL="http://localhost:8787"
```

> Ganti `JWT_SECRET` dan `ADMIN_PASSWORD` sebelum dipakai di produksi. `ADMIN_*` hanya dipakai saat membuat akun admin pertama (bila tabel `admin_users` masih kosong).

### 5. Buat tabel & seed data awal

Cara yang disarankan adalah membuat tabel langsung dari skema Prisma:

```bash
npm run db:push   # membuat/menyinkronkan tabel dari prisma/schema.prisma
npm run migrate   # seed role, akun admin, menu, page sections, site settings, dan konten awal
```

Jika ingin memakai phpMyAdmin/HeidiSQL, pilih database `smkn1_tana_tidung` lalu impor `sql/mysql_schema.sql`. File SQL ini membuat struktur tabel saja; jalankan `npm run migrate` setelahnya untuk mengisi data awal. `prisma/schema.prisma` tetap menjadi sumber skema utama.

### 6. Jalankan aplikasi

```bash
npm run dev
```

Perintah ini menjalankan dua proses sekaligus:

- **API Express** → `http://localhost:8787`
- **Frontend Vite** → `http://localhost:3000` (proxy `/api` dan `/uploads` ke API)

Buka `http://localhost:3000`. Halaman admin ada di `http://localhost:3000/admin` dengan akun default:

- Email: `admin@smkn1.sch.id`
- Password: `admin123`

## 📜 Skrip NPM

| Skrip | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan API (`tsx watch`) + Vite sekaligus |
| `npm run dev:server` | Jalankan API saja di port `PORT` (default 8787) |
| `npm run dev:web` | Jalankan frontend Vite saja di port 3000 |
| `npm run build` | Build frontend production ke `dist/` |
| `npm run start` | Jalankan API Express (dan sajikan `dist/` bila sudah di-build) |
| `npm run lint` | Type-check TypeScript (`tsc --noEmit`) |
| `npm run db:push` | Sinkronkan skema Prisma ke MySQL |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:schema:export` | Perbarui `sql/mysql_schema.sql` dari skema Prisma |
| `npm run db:studio` | Buka Prisma Studio |
| `npm run migrate` / `npm run seed` | Seed data awal (idempoten) |
| `npm run admin:create -- <email> <password> "<Nama>" [role]` | Tambah akun admin baru (`super_admin` / `content_editor`) |
| `npm run clean` | Hapus folder `dist` |

## 🔑 Autentikasi & Hak Akses (RBAC)

- Login admin: `POST /api/auth/login` → mengembalikan JWT (berlaku 7 hari). Token disimpan di `localStorage` (`smkn1_admin_token`).
- Role awal:
  - **super_admin** — akses penuh ke semua modul (bypass).
  - **content_editor** — create/read/update artikel & program, read menu; tanpa delete.
- Izin disimpan di tabel `admin_permissions` dan **selalu diperiksa di server** (`requireAuth` + `requirePermission`) untuk setiap endpoint admin.
- Menu sidebar admin otomatis menyesuaikan izin `read` pengguna.
- Pengelolaan role & pengguna: menu **Hak Akses / RBAC** di admin.

## 🔌 Ringkasan Endpoint API

Semua endpoint berprefix `/api`.

**Publik**

- `GET /api/health`
- `GET /api/articles`, `GET /api/programs` (`?status=published|draft|archived|all`, non-published perlu token admin)
- `GET /api/faqs`, `GET /api/hero-content`, `GET /api/school-profile`, `GET /api/spmb-content`, `GET /api/news-content`, `GET /api/contact-content`
- `GET /api/site-settings`, `GET /api/menu-items`, `GET /api/page-sections?publicOnly=true`, `GET /api/custom-fields?table_name=programs|articles`
- `POST /api/newsletter` `{ email }`
- `GET/POST/DELETE /api/articles/:id/likes` `{ device_id }`

**Admin (Bearer token)**

- `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard/stats`
- CRUD `POST/PUT/DELETE /api/articles`, `/api/programs`
- `PUT /api/hero-content`, `/api/school-profile`, `/api/spmb-content`, `/api/news-content`, `/api/contact-content`
- `PUT /api/site-settings/:key` `{ value }`
- CRUD menu: `GET/POST /api/menu-items`, `PUT/DELETE /api/menu-items/:id`, `PUT /api/menu-items/reorder`
- Page builder: `GET/POST /api/page-sections`, `PUT/DELETE /api/page-sections/:id`, `PUT /api/page-sections/layout`
- Custom fields: `GET/POST /api/custom-fields`, `PUT/DELETE /api/custom-fields/:id`
- Media library: `GET /api/media`, `POST /api/media` (multipart field `file`, max 2MB, jpg/png/webp/gif), `DELETE /api/media/:id`
- FAQ (generic CRUD): `GET/POST /api/crud/faqs`, `PUT/DELETE /api/crud/faqs/:id`
- RBAC: `GET /api/admin/rbac`, `PUT /api/admin/permissions`, `POST /api/admin/users`, `PUT /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`

**Static**: file media diakses di `GET /uploads/<nama-file>`.

## 🚢 Build & Menjalankan Production

```bash
npm run build
npm run start
```

Express akan menyajikan:
- API di `/api`
- file upload di `/uploads`
- hasil build frontend (`dist/`) untuk semua route lainnya (SPA fallback)

Jika frontend dan API berada di origin/port berbeda, isi `VITE_API_URL` saat build.

## 💾 Backup & Media

- **Database**: dump database MySQL `smkn1_tana_tidung` (mis. `mysqldump`).
- **Media upload**: backup folder `server/uploads/`. File di folder ini tidak masuk git (`.gitignore`).

## 📝 Catatan

- Data awal berasal dari `src/data/cms.ts` dan di-seed oleh `scripts/migrate-data.ts`.
- Folder `sql/`, file `supabase_setup.sql`, `supabase_migration_3.sql`, dan `MIGRATE_TO_SUPABASE.md` hanyalah **arsip** dari implementasi Supabase sebelumnya dan tidak lagi dipakai oleh aplikasi.
