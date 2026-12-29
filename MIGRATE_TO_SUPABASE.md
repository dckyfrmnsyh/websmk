# Migrasi ke Supabase (ARSIP — TIDAK DIPAKAI LAGI)

> **Catatan:** Dokumen ini sudah **usang**. Proyek kini menggunakan **MySQL (Laragon) + Prisma + Express REST API**. Lihat `README.md` untuk panduan terbaru. File SQL Supabase di repositori hanya disimpan sebagai arsip.

Proyek ini telah dimigrasi agar dapat mengambil data dinamis dari Supabase. Secara default, apabila environment variable Supabase tidak disetel, aplikasi akan melakukan "fallback" (kembali) menggunakan data statis dari `src/data/cms.ts` sehingga aplikasi tidak rusak.

## Langkah-Langkah Migrasi & Persiapan Supabase

1. **Buat Proyek di Supabase:**
   - Kunjungi [Supabase](https://supabase.com) dan buat proyek baru.
   - Masuk ke tab **SQL Editor**.

2. **Jalankan Script SQL:**
   - Buka file `sql/supabase_schema.sql` lalu jalankan isinya di SQL Editor. Script ini akan membuat tabel (`articles`, `programs`, `faqs`, `newsletter_subscribers`, `hero_content`, `school_profile`, `article_likes`) beserta index-nya.
   - Buka file `sql/supabase_policies.sql` lalu jalankan isinya. Script ini akan mengaktifkan Row-Level Security (RLS) dan mengatur policy agar data bisa diakses oleh publik (READ-only untuk konten, INSERT-allowed untuk newsletter dan likes).

3. **Atur Environment Variables (.env):**
   - Salin `.env.example` menjadi `.env` (file `.env` tidak boleh di-commit).
   - Isi variabel berikut dari dashboard Supabase Anda (Settings -> API):
     ```env
     VITE_SUPABASE_URL=https://<PROJECT_ID>.supabase.co
     VITE_SUPABASE_ANON_KEY=<anon_key_anda>
     SUPABASE_SERVICE_ROLE_KEY=<service_role_key_anda>
     ```
   *(Peringatan: Jangan pernah mempublikasikan nilai `SUPABASE_SERVICE_ROLE_KEY` ke publik. Key ini hanya digunakan untuk script migrasi admin).*

4. **Install Dependencies:**
   Pastikan Anda sudah menginstall library yang baru ditambahkan (`@supabase/supabase-js`, `dotenv`, `ts-node`):
   ```bash
   npm install
   ```

5. **Jalankan Script Migrasi Data (Satu Kali Saja):**
   Script ini akan membaca data arsip dari `src/data/cms.ts` dan menyimpannya ke tabel Supabase.
   ```bash
   npm run migrate
   ```
   *Anda akan melihat log "Migration completed successfully!" jika sukses.*

6. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```
   Aplikasi sekarang menggunakan hooks (di folder `src/hooks/`) untuk melakukan data fetching langsung dari Supabase!

## Potensi Risiko & Pekerjaan Selanjutnya

- **Manajemen Gambar:** Saat ini script migrasi menyimpan URL/path gambar persis seperti yang ada di `cms.ts` (beberapa menggunakan URL Unsplash). Jika ada gambar di folder lokal `/public`, admin direkomendasikan untuk memindahkannya ke **Supabase Storage** agar sepenuhnya cloud-native.
- **Admin Panel UI:** Web ini belum memiliki halaman Admin. Anda bisa menggunakan Supabase Studio (dashboard web Supabase) untuk menambah/mengedit data, atau mengembangkan Admin Panel terpisah.
- **SSO / Autentikasi:** Fitur Supabase Auth belum diterapkan ke publik karena UI saat ini belum memiliki fitur pendaftaran login siswa. Bisa diekstensi nanti jika SPMB dibuat fully-integrated.
- **Penghapusan File Statis (Opsional):** Setelah migrasi sukses dan web dipastikan stabil menggunakan Supabase, Anda dapat menghapus file `src/data/cms.ts` dan logic "fallback" di dalam hooks untuk merampingkan codebase. (Saat ini CMS disimpan sebagai backup otomatis).
