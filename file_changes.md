# Laporan Perubahan File (Supabase Migration)

| Path File | Ringkasan Perubahan | Alasan Perubahan |
|---|---|---|
| `package.json` | Menambahkan library `@supabase/supabase-js`, `dotenv`, `ts-node` serta script `"migrate": "ts-node --esm scripts/migrate-data.ts"`. | Dibutuhkan untuk koneksi Supabase, environment loading, dan eksekusi script migrasi berbasis TypeScript. |
| `.env.example` | Menambahkan placeholder `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`. | Memberikan contoh panduan environment keys tanpa mengekspos secrets asli. |
| `sql/supabase_schema.sql` | *(Baru)* Berisi perintah CREATE TABLE dan CREATE INDEX. | Mendefinisikan struktur database di Supabase sesuai dengan data JSON statis. |
| `sql/supabase_policies.sql` | *(Baru)* Berisi perintah untuk enable RLS dan membuat kebijakan akses keamanan. | Menerapkan praktik keamanan terbaik dengan Row-Level Security agar data aman dari injeksi publik. |
| `src/lib/supabase.ts` | *(Baru)* Membuat instansiasi `supabase` client. | Menjadi titik pusat koneksi Supabase untuk frontend. |
| `src/hooks/useArticles.ts` | *(Baru)* Hook untuk mengambil data `articles`. | Memisahkan logic pengambilan data dari UI dan menangani state loading/error. |
| `src/hooks/usePrograms.ts` | *(Baru)* Hook untuk mengambil data `programs`. | Memisahkan logic data Program Keahlian. |
| `src/hooks/useFAQ.ts` | *(Baru)* Hook untuk mengambil data `faqs`. | Memisahkan logic data FAQ. |
| `src/hooks/useHeroContent.ts` | *(Baru)* Hook untuk mengambil data `hero_content`. | Menggantikan pemanggilan hardcode CMS_DATA.hero. |
| `src/hooks/useSchoolProfile.ts` | *(Baru)* Hook untuk mengambil data `school_profile`. | Menggantikan pemanggilan hardcode CMS_DATA.profile. |
| `src/hooks/useNewsletter.ts` | *(Baru)* Hook pengelolaan submit form ke tabel `newsletter_subscribers`. | Menangani mutasi data (INSERT) untuk subscriber secara asinkron. |
| `src/hooks/useArticleLikes.ts` | *(Baru)* Hook pengelolaan persistensi "Likes" dengan `device_id` localStorage. | Melakukan sinkronisasi aksi Like dengan database pusat (tabel `article_likes` & `articles`). |
| `src/components/NewsArticle.tsx` | *(Baru)* Mengekstrak komponen kartu artikel. | Dibutuhkan agar setiap kartu artikel bisa memanggil state hook `useArticleLikes` secara independen. |
| `src/components/NewsletterForm.tsx` | *(Baru)* Mengekstrak form newsletter. | Dibutuhkan agar manajemen form submit hook `useNewsletter` terenkapsulasi rapi di luar App.tsx. |
| `scripts/migrate-data.ts` | *(Baru)* Script berbasis backend (ts-node) menggunakan Service Role Key. | Untuk memindahkan (seeding) otomatis seluruh data dari `cms.ts` ke database Supabase milik pengguna. |
| `src/App.tsx` | Menghapus state terkait Likes/Newsletter. Mengganti variabel hardcode (ex: CMS_DATA.hero) menjadi state/hooks (ex: `hero`). Merender `<NewsArticle>` dan `<NewsletterForm>`. | Mengintegrasikan seluruh arsitektur data dinamis baru ke antarmuka utama tanpa memecah desain aslinya. |
| `MIGRATE_TO_SUPABASE.md` | *(Baru)* Dokumen langkah demi langkah untuk melakukan sinkronisasi backend. | Instruksi khusus dan dokumentasi bagi pengguna untuk menjalankan script Supabase secara mandiri. |
