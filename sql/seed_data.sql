-- Insert hero content
INSERT INTO hero_content (
  badge_text, title_line1, title_line2, description, cta_text, secondary_cta_text, 
  accreditation_grade, accreditation_label, bg_image_url, floating_badges, system_notice
) VALUES (
  'Pusat Keunggulan (Center of Excellence)',
  'Mencetak Generasi',
  'Vokasi Masa Depan',
  'SMK Negeri 1 Tana Tidung hadir sebagai pelopor pendidikan vokasi berbasis teknologi dan kewirausahaan. Siap mencetak lulusan kompeten, berkarakter, dan berdaya saing global di era industri 4.0.',
  'Jelajahi Program',
  'Profil Sekolah',
  'A',
  'Akreditasi Nasional',
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2000&auto=format&fit=crop',
  '[{"iconName": "Award", "label": "Sekolah Adiwiyata"}, {"iconName": "BookOpen", "label": "Kurikulum Merdeka"}]'::jsonb,
  'Penerimaan Siswa Baru 2026/2027 Segera Dibuka!'
);

-- Insert school profile
INSERT INTO school_profile (
  badge_text, title, paragraphs, image_url, stats, benefits, video_profile_url, more_info_button_text, video_button_text
) VALUES (
  'Profil Institusi',
  'Lebih Dari Sekadar Tempat Belajar',
  '["Berdiri di jantung Kabupaten Tana Tidung, SMK Negeri 1 Tana Tidung (SMKN 1 TT) telah bertransformasi menjadi barometer pendidikan vokasi di Kalimantan Utara. Kami memadukan kedisiplinan taruna dengan kurikulum industri terkini.", "Dengan fasilitas laboratorium standar industri, tenaga pendidik bersertifikasi asesor BNSP, dan jejaring kemitraan (Link & Match) dengan puluhan perusahaan nasional, kami memastikan setiap lulusan siap bekerja, melanjutkan studi, maupun berwirausaha."]'::jsonb,
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop',
  '[{"value": "15+", "label": "Mitra Industri"}, {"value": "90%", "label": "Lulusan Terserap"}, {"value": "4", "label": "Program Keahlian"}, {"value": "A", "label": "Akreditasi Institusi"}]'::jsonb,
  '["Kurikulum Berbasis Proyek (PjBL)", "Laboratorium Standar Industri 4.0", "Sertifikasi Kompetensi BNSP", "Sistem Pembinaan Ketarunaan"]'::jsonb,
  'https://youtube.com',
  'Informasi Lengkap',
  'Video Profil'
);

-- Insert programs
INSERT INTO programs (
  id, name, slug, tagline, "desc", prospects, skills, features, color, light_bg, icon_name, img_url
) VALUES
('prog-1', 'Bisnis Digital', 'bisnis-digital', 'Mencetak digitalpreneur dan pakar pemasaran digital berwawasan global.', 'Program keahlian yang berfokus pada penguasaan ekosistem bisnis online, digital marketing, manajemen e-commerce, hingga desain konten kreatif untuk kebutuhan komersial.', '["Digital Marketer", "Social Media Specialist", "E-Commerce Manager", "Content Creator", "Wirausahawan Digital"]'::jsonb, '["Search Engine Optimization (SEO)", "Social Media Management & Ads", "Fotografi & Videografi Produk", "Copywriting & Content Strategy", "Analitik Bisnis Digital"]'::jsonb, '["Laboratorium Digital Marketing", "Studio Mini Fotografi Produk", "Lisensi Software Bisnis", "Sertifikasi Digital Marketing BNSP"]'::jsonb, '#0057C2', 'bg-[#F0F7FF]', 'MonitorSmartphone', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop'),
('prog-2', 'Agribisnis Tanaman Pangan & Hortikultura', 'agribisnis-tanaman-pangan', 'Mewujudkan pertanian modern yang presisi, efisien, dan berkelanjutan.', 'Mempelajari siklus lengkap agribisnis dari penyiapan lahan, pembibitan, teknik budidaya modern (hidroponik/aeroponik), hingga pascapanen dan pemasaran hasil pertanian.', '["Agronom", "Penyuluh Pertanian", "Pengusaha Hortikultura", "Quality Control Pertanian", "Konsultan Agribisnis"]'::jsonb, '["Kultur Jaringan & Pembibitan", "Sistem Pertanian Hidroponik", "Pengendalian Hama Terpadu", "Pengoperasian Alat Mesin Pertanian", "Manajemen Pascapanen"]'::jsonb, '["Greenhouse Hidroponik Modern", "Lahan Praktik Budidaya Ekstensif", "Laboratorium Kultur Jaringan", "Traktor & Alsintan Modern"]'::jsonb, '#16a34a', 'bg-[#F0FDF4]', 'Leaf', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?q=80&w=800&auto=format&fit=crop'),
('prog-3', 'Desain Komunikasi Visual', 'desain-komunikasi-visual', 'Mengubah ide brilian menjadi karya visual yang komunikatif dan berdampak.', 'Membentuk desainer grafis, ilustrator, dan videografer andal yang mampu memecahkan masalah komunikasi visual melalui pendekatan estetika dan teknologi terkini.', '["Graphic Designer", "Illustrator", "Video Editor & Animator", "UI/UX Designer", "Art Director"]'::jsonb, '["Desain Grafis Percetakan", "Ilustrasi Digital & Vector", "Fotografi & Videografi Sinematik", "Animasi 2D/3D & Motion Graphic", "Desain Antarmuka (UI/UX)"]'::jsonb, '["Lab Komputer Grafis (iMac/PC High-End)", "Studio Fotografi & Greenscreen", "Drawing Tablet Pro", "Mesin Cetak Digital (Printer Large Format)"]'::jsonb, '#9333ea', 'bg-[#FAF5FF]', 'Palette', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop'),
('prog-4', 'Manajemen Perkantoran & Layanan Bisnis', 'manajemen-perkantoran', 'Membentuk tenaga administrator profesional dan pengelola operasional bisnis handal.', 'Membekali siswa dengan keterampilan administrasi perkantoran modern, manajemen kearsipan digital, komunikasi bisnis profesional, public relations, penguasaan aplikasi office tingkat lanjut, dan etika layanan prima perkantoran.', '["Executive Assistant", "Office Administrator", "Public Relations Staff", "Customer Service Officer", "Human Resource Administrator"]'::jsonb, '["Digital Filing & Database", "Komunikasi Bisnis & Korespondensi", "Manajemen Rapat & Agenda Kerja", "Aplikasi Office Tingkat Lanjut", "Layanan Pelanggan & Public Relations"]'::jsonb, '["Simulated Office Lab", "Smart Meeting Room", "Sertifikasi Kearsipan BNSP", "Mitra Lembaga Pemerintahan & BUMN"]'::jsonb, '#003B8E', 'bg-[#F0F5FC]', 'Briefcase', 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop');

-- Insert faqs
INSERT INTO faqs (
  q, a
) VALUES
('Apakah benar biaya pendaftaran di SMKN 1 Tana Tidung 100% gratis?', 'Ya, benar sekali. Semua proses penerimaan peserta didik baru (SPMB) mulai dari pembelian formulir, seleksi masuk, hingga pendaftaran ulang diselenggarakan 100% tanpa dipungut biaya apapun (gratis).'),
('Berapa kapasitas kouta siswa yang diterima pada masing-masing jurusan?', 'Pada tahun ajaran ini, kami membatasi penerimaan sebanyak maksimal 30 taruna-taruni baru per kelas/jurusan untuk memastikan kualitas pembelajaran praktik yang intensif dan eksklusif di dalam laboratorium.'),
('Bagaimana sistem magang (PKL) industri bagi para taruna?', 'Praktek Kerja Lapangan (PKL) diselenggarakan pada semester 4 atau 5 selama minimal 6 bulan penuh di mitra DU/DI yang relevan, baik lokal di Kaltara, maupun nasional di kota-kota besar di Indonesia.'),
('Apa sajakah ekstrakurikuler yang dapat diikuti taruna?', 'Kami menyediakan berbagai macam ekstrakurikuler menarik, mulai dari Pramuka Vokasi, Palang Merah Remaja (PMR), Multimedia Creative Club, Robotika Pertanian, Futsal, Basket, hingga seni pertunjukan tari tradisional.');

-- Insert articles
INSERT INTO articles (
  id, category, date, title, summary, content, image_url, views, likes
) VALUES
('news-1', 'Prestasi', '24 Juni 2026', 'SMK Negeri 1 Tana Tidung Raih Juara 1 Lomba Keterampilan Siswa (LKS) Bidang DKV Tingkat Provinsi', 'Taruna berprestasi atas nama Muhammad Revan sukses mempersembahkan medali emas dengan inovasi rancang bangun identitas visual pariwisata lokal Kalimantan Utara.', 'PRESTASI GEMILANG! Taruna SMKN 1 Tana Tidung kembali mengharumkan nama sekolah di tingkat Provinsi Kalimantan Utara. Dalam ajang Lomba Keterampilan Siswa (LKS) 2026, Muhammad Revan dari kelas XI DKV berhasil merebut Juara 1 di bidang lomba Desain Grafis Teknologi (Graphic Design Technology). Karya visual bertema ''Exotic Tana Tidung'' yang memadukan keindahan alam lokal dengan sentuhan ilustrasi modern berhasil memukau dewan juri industri. Revan berhak melaju mewakili Provinsi ke tingkat nasional yang akan diadakan di Jakarta akhir tahun ini. Kepala Sekolah Dra. Hj. Marlina, M.Pd. menyampaikan rasa bangga yang luar biasa dan menegaskan komitmen sekolah untuk terus mendukung potensi kreativitas peserta didik.', 'https://images.unsplash.com/photo-1523287562758-66c7fc58967f?q=80&w=600&auto=format&fit=crop', 245, 98),
('news-2', 'Kegiatan', '20 Juni 2026', 'Penandatanganan MOU Kerja Sama Strategis (Link & Match) dengan 10 Perusahaan Digital Nasional', 'Langkah konkret mewujudkan lulusan siap kerja langsung terserap industri e-commerce dan agensi kreatif papan atas Indonesia.', 'LINK & MATCH INDUSTRI! Sebagai upaya memastikan keselarasan kurikulum sekolah dengan kebutuhan industri modern, SMKN 1 Tana Tidung resmi menandatangani Memorandum of Understanding (MoU) dengan 10 perusahaan teknologi, agrikultur, dan kreatif terkemuka. Kerja sama ini mencakup penyelarasan kurikulum, magang industri (PKL) bersertifikasi untuk taruna, program guru tamu, hingga jaminan prioritas rekrutmen lulusan. Dengan adanya kemitraan strategis ini, para siswa dapat langsung merasakan atmosfer kerja nyata dan mengaplikasikan ilmu kompetensi mereka secara presisi.', 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=600&auto=format&fit=crop', 189, 72),
('news-3', 'Informasi', '15 Juni 2026', 'Penerimaan Peserta Didik Baru (SPMB) Tahun Pelajaran 2026/2027 Resmi Dibuka secara Online', 'Pendaftaran 100% GRATIS tanpa biaya formulir ataupun uang gedung. Segera daftarkan diri Anda di salah satu dari 4 program keahlian unggulan kami.', 'INFORMASI SPMB! SMK Negeri 1 Tana Tidung resmi membuka pendaftaran Penerimaan Peserta Didik Baru (SPMB) untuk tahun pelajaran 2026/2027. Pendaftaran dapat diakses secara online melalui website resmi ini. Sesuai dengan kebijakan prioritas pemerataan vokasi daerah, pendaftaran dan seleksi diselenggarakan 100% GRATIS. Program keahlian yang dapat dipilih antara lain Bisnis Digital, Agribisnis Tanaman Pangan & Hortikultura, Desain Komunikasi Visual (DKV), dan Manajemen Perkantoran & Layanan Bisnis. Jangan lewatkan kesempatan emas membangun karir masa depan cerah Anda!', 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=600&auto=format&fit=crop', 412, 154);

-- Insert SPMB content
INSERT INTO spmb_content (
  badge_text, title, target_year, official_registration_url, free_registration_label,
  free_registration_value, description, schedule_title, schedules, qr_label,
  qr_sublabel, qr_value, requirements_title, requirements_subtitle, documents,
  check_status_label, check_status_notice
) VALUES (
  'SPMB GELOMBANG UTAMA TERBUKA',
  'Penerimaan Siswa Baru',
  '2026/2027',
  'https://kaltara.siap-ppdb.com',
  'Biaya Formulir & Seleksi',
  '100% GRATIS',
  'SMK Negeri 1 Tana Tidung mendukung penuh program peningkatan vokasi nasional dengan menyelenggarakan seleksi pendaftaran secara adil, transparan, dan bebas biaya pungutan pendidikan apa pun.',
  'Jadwal Kegiatan Seleksi',
  '[{"phase": "Pendaftaran", "dateRange": "21 - 25 Juni 2026", "colorClass": "text-white"}, {"phase": "Pengumuman", "dateRange": "26 Juni 2026", "colorClass": "text-[#36B36A]"}, {"phase": "Daftar Ulang", "dateRange": "27 - 30 Juni 2026", "colorClass": "text-[#FFD43B]"}]'::jsonb,
  'SCAN QR SPMB',
  'Pendaftaran via Smartphone',
  'SMKN1_SPMB_2026',
  'Syarat & Berkas Pendaftaran',
  'Harap siapkan dokumen digital berikut sebelum mengisi formulir online.',
  '["Scan Ijazah SMP/MTs Sederajat / Surat Keterangan Lulus (SKL)", "Kartu Keluarga (KK) & KTP Orang Tua / Wali Taruna", "Kartu NISN (Nomor Induk Siswa Nasional) Resmi", "Pas Foto Digital Berwarna Latar Merah / Biru (3x4)", "Surat Keterangan Berkelakuan Baik dari Sekolah Asal"]'::jsonb,
  'Cek Status Kelulusan Anda',
  'ONLINE'
);

-- Insert News content metadata
INSERT INTO news_content (
  badge_text, title, description, newsletter_title, newsletter_description,
  newsletter_placeholder, newsletter_cta, newsletter_success_message
) VALUES (
  'Update Terkini',
  'Berita & Informasi Sekolah',
  'Ikuti perkembangan prestasi, agenda kemitraan, dan informasi resmi dari humas SMK Negeri 1 Tana Tidung.',
  'Berlangganan Warta Pendidikan Sekolah',
  'Dapatkan info beasiswa, pengumuman kelulusan, & agenda pendaftaran gelombang kedua langsung di inbox email Anda.',
  'Alamat Email Anda...',
  'Ikut Serta',
  'Terima kasih! Alamat email Anda telah terdaftar sebagai pelanggan warta.'
);

-- Insert Contact content
INSERT INTO contact_content (
  title, address, phone, email, socials
) VALUES (
  'Kontak Lengkap',
  'Jl. Jenderal Sudirman RT. 06, Tideng Pale, Kec. Sesayap, Kabupaten Tana Tidung, Provinsi Kalimantan Utara.',
  '0821-5055-1212 (Humas SPMB)',
  'info@smkn1tanatidung.sch.id',
  '[{"id": "facebook", "name": "Facebook", "link": "#"}, {"id": "instagram", "name": "Instagram", "link": "#"}, {"id": "youtube", "name": "YouTube", "link": "#"}, {"id": "twitter", "name": "Twitter", "link": "#"}]'::jsonb
);
