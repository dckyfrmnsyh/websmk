import { ProgramDetail, Article } from "../types";

/**
 * =========================================================================
 * CMS CONFIGURATION BLUEPRINT (JSON-Serializable Content Structure)
 * =========================================================================
 * 
 * This file contains all static copy, text blocks, image URLs, and settings
 * for the SMK Negeri 1 Tana Tidung landing page. 
 * 
 * To integrate with any Headless CMS (e.g., Strapi, Sanity, Contentful, 
 * or Firebase Firestore):
 * 1. Store this exact JSON-compatible structure in your CMS schema / database.
 * 2. Fetch the data dynamically inside App.tsx in a `useEffect` hook.
 * 3. Replace the local `CMS_DATA` reference with your fetched state.
 * 
 * Note: Dynamic components like icons are stored as strings (e.g. "Sprout")
 * and mapped inside the UI components to maintain strict JSON serializability.
 */

export const CMS_DATA = {
  general: {
    schoolName: "SMK NEGERI 1 TANA TIDUNG",
    shortName: "SMKN 1 Tana Tidung",
    province: "Provinsi Kalimantan Utara",
    tagline: "Pelayanan Prima, Unggul Mutu",
    logoText: "SMK NEGERI 1 TANA TIDUNG",
    footerDescription: "Lembaga pendidikan vokasi terkemuka di Kalimantan Utara yang berkomitmen menghasilkan lulusan berkarakter mulia, adaptif, kompeten, dan berdaya saing global.",
    copyright: "© 2026 SMK Negeri 1 Tana Tidung. Semua Hak Cipta Dilindungi Undang-Undang."
  },

  navigation: [
    { id: "beranda", label: "Beranda" },
    { id: "profil", label: "Profil" },
    { id: "visimisi", label: "Visi Misi" },
    { id: "program", label: "Program Keahlian" },
    { id: "spmb", label: "SPMB 2026" },
    { id: "berita", label: "Berita & Artikel" }
  ],

  hero: {
    badgeText: "Pendaftaran Taruna Baru TP 2026/2027 Dibuka",
    titleLine1: "Masa Depanmu",
    titleLine2: "Dimulai di Sini",
    description: "Mewujudkan peserta didik yang Berkarakter, Adaptif, Kompeten, dan Siap Kerja. Mari temukan potensi terbaikmu bersama budaya BERAKSI.",
    ctaText: "Daftar SPMB Sekarang",
    secondaryCtaText: "Lihat Program Keahlian",
    accreditationGrade: "Grade A (Sangat Baik)",
    accreditationLabel: "Terakreditasi",
    bgImageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1400&auto=format&fit=crop",
    floatingBadges: [
      { text: "Pemkab Tana Tidung", iconName: "School" },
      { text: "Provinsi Kaltara", iconName: "Map" },
      { text: "SMK BISA HEBAT", iconName: "Sparkles" }
    ],
    systemNotice: "Sistem Informasi Terintegrasi Kal-Utara"
  },

  features: [
    {
      id: "feat-1",
      title: "Project-Based Learning",
      description: "Siswa tidak hanya belajar teori, tapi langsung menggarap studi kasus & proyek komersial dari mitra industri terpercaya.",
      iconName: "BookOpen",
      colorType: "orange"
    },
    {
      id: "feat-2",
      title: "PKL Industri Nasional",
      description: "Program Praktik Kerja Lapangan terstruktur di perusahaan-perusahaan teknologi, digital perkantoran, & modern agriculture.",
      iconName: "Building",
      colorType: "blue"
    },
    {
      id: "feat-3",
      title: "Sertifikasi BNSP",
      description: "Setiap lulusan dibekali sertifikat resmi Badan Nasional Sertifikasi Profesi yang diakui penuh oleh HRD nasional & luar negeri.",
      iconName: "Award",
      colorType: "green"
    },
    {
      id: "feat-4",
      title: "Siap Kerja & Wirausaha",
      description: "Inkubator Bisnis internal kami memfasilitasi modal & bimbingan usaha bagi taruna yang ingin meluncurkan bisnis mandiri sebelum lulus.",
      iconName: "Briefcase",
      colorType: "pink"
    }
  ],

  profile: {
    badgeText: "Mengenal Lebih Dekat",
    title: "Mencetak Generasi Vokasi Unggul & Berkarakter",
    paragraphs: [
      "SMK Negeri 1 Tana Tidung berdiri sebagai pelopor pendidikan kejuruan berstandar modern di Provinsi Kalimantan Utara. Kami mendedikasikan diri untuk merancang lingkungan belajar yang inovatif, inklusif, dan relevan dengan akselerasi digital saat ini.",
      "Dengan mengintegrasikan kemitraan erat bersama Dunia Usaha dan Dunia Industri (DU/DI), kami memastikan setiap taruna tidak hanya mahir secara akademis, namun memiliki kompetensi aplikatif dan etos kerja profesional terbaik sesuai standardisasi global."
    ],
    imageUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=800&auto=format&fit=crop",
    stats: [
      { number: "10+", label: "Mitra Industri Aktif", iconName: "Users" },
      { number: "Juara", label: "Vokasi Kaltara", iconName: "Sparkles" }
    ],
    benefits: [
      { title: "Fasilitas Modern", desc: "Gedung mandiri, lab multimedia, dan greenhouse pintar." },
      { title: "Instruktur Expert", desc: "Dipandu oleh guru bersertifikasi industri nasional." }
    ],
    videoProfileUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Default placeholder
    moreInfoButtonText: "Selengkapnya",
    videoButtonText: "Tonton Video Profil"
  },

  visionMission: {
    badgeText: "Landasan Operasional",
    title: "Visi, Misi & Motto Sekolah",
    subtitle: "Pilar spiritual, moral, dan etos kerja yang melandasi setiap gerak langkah civitas akademika SMK Negeri 1 Tana Tidung.",
    vision: {
      title: "Visi Sekolah",
      text: "Menjadi pusat pendidikan kejuruan unggulan yang agamis, mencetak lulusan berkarakter mulia, adaptif, kompeten, siap berkompetisi global, dan berjiwa technopreneur mandiri.",
      cultureTitle: "Budaya Nilai Utama:",
      values: ["Berkarakter", "Adaptif", "Kompeten", "Siap Kerja"]
    },
    motto: {
      title: "Motto Kami",
      points: [
        { num: "1", text: "Pelayanan Prima (Excellent Service)" },
        { num: "2", text: "Unggul dalam Mutu (Top Quality)" },
        { num: "3", text: "Berdaya Saing Global (Global Competitiveness)" }
      ],
      cultureNotice: "Budaya Kerja BERAKSI"
    },
    mission: {
      title: "Misi Utama",
      points: [
        "Menyelenggarakan tata kelola sekolah transparan berstandar manajemen mutu.",
        "Mengembangkan kompetensi berbasis revolusi industri digital & sains terapan.",
        "Menanamkan budi pekerti religius dan kemandirian berwirausaha."
      ],
      approvalNotice: "Disetujui Komite Sekolah Kaltara"
    }
  },

  programs: [
    {
      id: "bd",
      name: "Bisnis Digital",
      slug: "E-Commerce & Digital Marketing",
      tagline: "Menjadi ahli pemasaran digital dan technopreneur berdaya saing global.",
      desc: "Membekali siswa dengan kompetensi bisnis online, manajemen marketplace, search engine optimization (SEO), social media marketing, content creation, dan analisis data keuangan digital. Siswa dilatih langsung mengelola inkubator bisnis sekolah.",
      prospects: ["Social Media Specialist", "Digital Advertiser", "E-Commerce Officer", "Content Creator", "Technopreneur Baru"],
      skills: ["Pemasaran Online & Ads", "Pengelolaan Toko Digital (E-commerce)", "Copywriting & Content Marketing", "Analisis Finansial POS Digital", "Layanan Pelanggan Interaktif"],
      features: ["Smart Retail Lab", "Business Incubation Room", "Sertifikasi Digital Marketing Industri", "Kemitraan Tokopedia & Shopee"],
      color: "#FF8A00",
      lightBg: "bg-[#FFF8F0]",
      iconName: "TrendingUp",
      imgUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop"
    },
    {
      id: "agri",
      name: "Agribisnis Tanaman Pangan & Hortikultura",
      slug: "Modern Smart Agriculture",
      tagline: "Integrasi teknologi pertanian pintar dan ketahanan pangan berkelanjutan.",
      desc: "Mendidik taruna-taruni menguasai teknologi hortikultura, perkebunan modern, pembibitan dengan kultur jaringan, teknik hidroponik otomatis (IoT), dan manajemen bisnis hasil tani unggulan Kalimantan Utara.",
      prospects: ["Agropreneur Modern", "Formulator Nutrisi Tanaman", "Supervisor Kebun Mandiri", "Konsultan Lanskap Tani", "Teknisi Smart Farming"],
      skills: ["Sistem Hidroponik & Greenhouse", "Kultur Jaringan Tanaman", "Teknologi Irigasi & IoT Tani", "Pemasaran Komoditas Agribisnis", "Pengolahan Pupuk & Pestisida Organik"],
      features: ["Greenhouse Sekolah Terkontrol", "Lahan Praktik Agribisnis Luas", "Alat Pertanian Modern & Drone", "Kerjasama Industri Hortikultura Regional"],
      color: "#36B36A",
      lightBg: "bg-[#F3FCF6]",
      iconName: "Sprout",
      imgUrl: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?q=80&w=800&auto=format&fit=crop"
    },
    {
      id: "dkv",
      name: "Desain Komunikasi Visual",
      slug: "Creative Multimedia & Design",
      tagline: "Mengubah ide kreatif menjadi karya visual bernilai tinggi di industri kreatif.",
      desc: "Menyelenggarakan pembelajaran videografi, fotografi profesional, desain grafis komputer, ilustrasi digital, UI/UX mobile design, dan branding bisnis. Siswa dibimbing menciptakan portofolio berstandar agensi multinasional.",
      prospects: ["Graphic Designer", "Video Editor & Videographer", "UI/UX Designer Junior", "Brand Identity Specialist", "Animator & Illustrator"],
      skills: ["Desain Vektor & Manipulasi Foto", "Teknik Sinematografi & Editing Video", "Branding & Logo Identity", "Fotografi Studio & Lighting", "Desain Layout & Portofolio Kreatif"],
      features: ["Studio Multimedia Full AC", "Kamera DSLR & Mirrorless Industri", "Komputer Spesifikasi Tinggi (i7/RTX)", "Agensi Kreatif Internal Siswa"],
      color: "#0057C2",
      lightBg: "bg-[#EAF5FF]",
      iconName: "Monitor",
      imgUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop"
    },
    {
      id: "mp",
      name: "Manajemen Perkantoran & Layanan Bisnis",
      slug: "Corporate Administration & Service",
      tagline: "Membentuk tenaga administrator profesional dan pengelola operasional bisnis handal.",
      desc: "Membekali siswa dengan keterampilan administrasi perkantoran modern, manajemen kearsipan digital, komunikasi bisnis profesional, public relations, penguasaan aplikasi office tingkat lanjut, dan etika layanan prima perkantoran.",
      prospects: ["Executive Assistant", "Office Administrator", "Public Relations Staff", "Customer Service Officer", "Human Resource Administrator"],
      skills: ["Digital Filing & Database", "Komunikasi Bisnis & Korespondensi", "Manajemen Rapat & Agenda Kerja", "Aplikasi Office Tingkat Lanjut", "Layanan Pelanggan & Public Relations"],
      features: ["Simulated Office Lab", "Smart Meeting Room", "Sertifikasi Kearsipan BNSP", "Mitra Lembaga Pemerintahan & BUMN"],
      color: "#003B8E",
      lightBg: "bg-[#F0F5FC]",
      iconName: "Briefcase",
      imgUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop"
    }
  ] as ProgramDetail[],

  spmb: {
    badgeText: "SPMB GELOMBANG UTAMA TERBUKA",
    title: "Penerimaan Siswa Baru",
    targetYear: "2026/2027",
    officialRegistrationUrl: "https://kaltara.siap-ppdb.com",
    freeRegistrationLabel: "Biaya Formulir & Seleksi",
    freeRegistrationValue: "100% GRATIS",
    description: "SMK Negeri 1 Tana Tidung mendukung penuh program peningkatan vokasi nasional dengan menyelenggarakan seleksi pendaftaran secara adil, transparan, dan bebas biaya pungutan pendidikan apa pun.",
    scheduleTitle: "Jadwal Kegiatan Seleksi",
    schedules: [
      { phase: "Pendaftaran", dateRange: "21 - 25 Juni 2026", colorClass: "text-white" },
      { phase: "Pengumuman", dateRange: "26 Juni 2026", colorClass: "text-[#36B36A]" },
      { phase: "Daftar Ulang", dateRange: "27 - 30 Juni 2026", colorClass: "text-[#FFD43B]" }
    ],
    qrLabel: "SCAN QR SPMB",
    qrSublabel: "Pendaftaran via Smartphone",
    qrValue: "SMKN1_SPMB_2026",
    requirementsTitle: "Syarat & Berkas Pendaftaran",
    requirementsSubtitle: "Harap siapkan dokumen digital berikut sebelum mengisi formulir online.",
    documents: [
      "Scan Ijazah SMP/MTs Sederajat / Surat Keterangan Lulus (SKL)",
      "Kartu Keluarga (KK) & KTP Orang Tua / Wali Taruna",
      "Kartu NISN (Nomor Induk Siswa Nasional) Resmi",
      "Pas Foto Digital Berwarna Latar Merah / Biru (3x4)",
      "Surat Keterangan Berkelakuan Baik dari Sekolah Asal"
    ],
    checkStatusLabel: "Cek Status Kelulusan Anda",
    checkStatusNotice: "ONLINE"
  },

  news: {
    badgeText: "Update Terkini",
    title: "Berita & Informasi Sekolah",
    description: "Ikuti perkembangan prestasi, agenda kemitraan, dan informasi resmi dari humas SMK Negeri 1 Tana Tidung.",
    newsletterTitle: "Berlangganan Warta Pendidikan Sekolah",
    newsletterDescription: "Dapatkan info beasiswa, pengumuman kelulusan, & agenda pendaftaran gelombang kedua langsung di inbox email Anda.",
    newsletterPlaceholder: "Alamat Email Anda...",
    newsletterCta: "Ikut Serta",
    newsletterSuccessMessage: "Terima kasih! Alamat email Anda telah terdaftar sebagai pelanggan warta."
  },

  faqs: [
    { 
      q: "Apakah benar biaya pendaftaran di SMKN 1 Tana Tidung 100% gratis?", 
      a: "Ya, benar sekali. Semua proses penerimaan peserta didik baru (SPMB) mulai dari pembelian formulir, seleksi masuk, hingga pendaftaran ulang diselenggarakan 100% tanpa dipungut biaya apapun (gratis)." 
    },
    { 
      q: "Berapa kapasitas kouta siswa yang diterima pada masing-masing jurusan?", 
      a: "Pada tahun ajaran ini, kami membatasi penerimaan sebanyak maksimal 30 taruna-taruni baru per kelas/jurusan untuk memastikan kualitas pembelajaran praktik yang intensif dan eksklusif di dalam laboratorium." 
    },
    { 
      q: "Bagaimana sistem magang (PKL) industri bagi para taruna?", 
      a: "Praktek Kerja Lapangan (PKL) diselenggarakan pada semester 4 atau 5 selama minimal 6 bulan penuh di mitra DU/DI yang relevan, baik lokal di Kaltara, maupun nasional di kota-kota besar di Indonesia." 
    },
    { 
      q: "Apa sajakah ekstrakurikuler yang dapat diikuti taruna?", 
      a: "Kami menyediakan berbagai macam ekstrakurikuler menarik, mulai dari Pramuka Vokasi, Palang Merah Remaja (PMR), Multimedia Creative Club, Robotika Pertanian, Futsal, Basket, hingga seni pertunjukan tari tradisional." 
    }
  ],

  contact: {
    title: "Kontak Lengkap",
    address: "Jl. Jenderal Sudirman RT. 06, Tideng Pale, Kec. Sesayap, Kabupaten Tana Tidung, Provinsi Kalimantan Utara.",
    phone: "0821-5055-1212 (Humas SPMB)",
    email: "info@smkn1tanatidung.sch.id",
    socials: [
      { id: "facebook", name: "Facebook", link: "#" },
      { id: "instagram", name: "Instagram", link: "#" },
      { id: "youtube", name: "YouTube", link: "#" },
      { id: "twitter", name: "Twitter", link: "#" }
    ]
  }
};

export const defaultArticlesList: Article[] = [
  {
    id: "news-1",
    category: "Prestasi",
    date: "24 Juni 2026",
    title: "SMK Negeri 1 Tana Tidung Raih Juara 1 Lomba Keterampilan Siswa (LKS) Bidang DKV Tingkat Provinsi",
    summary: "Taruna berprestasi atas nama Muhammad Revan sukses mempersembahkan medali emas dengan inovasi rancang bangun identitas visual pariwisata lokal Kalimantan Utara.",
    content: "PRESTASI GEMILANG! Taruna SMKN 1 Tana Tidung kembali mengharumkan nama sekolah di tingkat Provinsi Kalimantan Utara. Dalam ajang Lomba Keterampilan Siswa (LKS) 2026, Muhammad Revan dari kelas XI DKV berhasil merebut Juara 1 di bidang lomba Desain Grafis Teknologi (Graphic Design Technology). Karya visual bertema 'Exotic Tana Tidung' yang memadukan keindahan alam lokal dengan sentuhan ilustrasi modern berhasil memukau dewan juri industri. Revan berhak melaju mewakili Provinsi ke tingkat nasional yang akan diadakan di Jakarta akhir tahun ini. Kepala Sekolah Dra. Hj. Marlina, M.Pd. menyampaikan rasa bangga yang luar biasa dan menegaskan komitmen sekolah untuk terus mendukung potensi kreativitas peserta didik.",
    imageUrl: "https://images.unsplash.com/photo-1523287562758-66c7fc58967f?q=80&w=600&auto=format&fit=crop",
    views: 245,
    likes: 98
  },
  {
    id: "news-2",
    category: "Kegiatan",
    date: "20 Juni 2026",
    title: "Penandatanganan MOU Kerja Sama Strategis (Link & Match) dengan 10 Perusahaan Digital Nasional",
    summary: "Langkah konkret mewujudkan lulusan siap kerja langsung terserap industri e-commerce dan agensi kreatif papan atas Indonesia.",
    content: "LINK & MATCH INDUSTRI! Sebagai upaya memastikan keselarasan kurikulum sekolah dengan kebutuhan industri modern, SMKN 1 Tana Tidung resmi menandatangani Memorandum of Understanding (MoU) dengan 10 perusahaan teknologi, agrikultur, dan kreatif terkemuka. Kerja sama ini mencakup penyelarasan kurikulum, magang industri (PKL) bersertifikasi untuk taruna, program guru tamu, hingga jaminan prioritas rekrutmen lulusan. Dengan adanya kemitraan strategis ini, para siswa dapat langsung merasakan atmosfer kerja nyata dan mengaplikasikan ilmu kompetensi mereka secara presisi.",
    imageUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=600&auto=format&fit=crop",
    views: 189,
    likes: 72
  },
  {
    id: "news-3",
    category: "Informasi",
    date: "15 Juni 2026",
    title: "Penerimaan Peserta Didik Baru (SPMB) Tahun Pelajaran 2026/2027 Resmi Dibuka secara Online",
    summary: "Pendaftaran 100% GRATIS tanpa biaya formulir ataupun uang gedung. Segera daftarkan diri Anda di salah satu dari 4 program keahlian unggulan kami.",
    content: "INFORMASI SPMB! SMK Negeri 1 Tana Tidung resmi membuka pendaftaran Penerimaan Peserta Didik Baru (SPMB) untuk tahun pelajaran 2026/2027. Pendaftaran dapat diakses secara online melalui website resmi ini. Sesuai dengan kebijakan prioritas pemerataan vokasi daerah, pendaftaran dan seleksi diselenggarakan 100% GRATIS. Program keahlian yang dapat dipilih antara lain Bisnis Digital, Agribisnis Tanaman Pangan & Hortikultura, Desain Komunikasi Visual (DKV), dan Manajemen Perkantoran & Layanan Bisnis. Jangan lewatkan kesempatan emas membangun karir masa depan cerah Anda!",
    imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=600&auto=format&fit=crop",
    views: 412,
    likes: 154
  }
];
