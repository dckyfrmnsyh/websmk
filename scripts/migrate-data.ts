/**
 * Seed / migrasi data awal ke MySQL (via Prisma).
 *
 * Jalankan setelah `prisma db push`:
 *   npm run migrate    (atau npm run seed)
 *
 * Script ini idempoten:
 * - Role & akun admin awal dibuat bila belum ada
 * - Menu, page sections, site settings dibuat bila belum ada (tidak menimpa editan admin)
 * - Konten dari src/data/cms.ts di-upsert berdasarkan ID
 */
import 'dotenv/config';
import { prisma } from '../server/lib/prisma';
import { ensureBaseRoles, ensureDefaultAdmin } from '../server/lib/seed';
import { CMS_DATA, defaultArticlesList } from '../src/data/cms.ts';

async function seedSiteSettings() {
  const settings = [
    {
      key: 'spmb_open',
      value: true,
      label: 'Pendaftaran SPMB Dibuka',
      description: 'Menentukan apakah tombol pendaftaran siswa baru (SPMB) aktif di situs publik.',
    },
    {
      key: 'maintenance_mode',
      value: false,
      label: 'Mode Pemeliharaan',
      description: 'Menonaktifkan akses situs publik dan menampilkan halaman pemeliharaan.',
    },
    {
      key: 'theme_primary_color',
      value: '#0057C2',
      label: 'Warna Tema Utama',
      description: 'Warna aksen utama website (Hex format).',
    },
    {
      key: 'hero_badge_text',
      value: 'SMK PUSAT KEUNGGULAN',
      label: 'Teks Badge Hero',
      description: 'Pemberitahuan teks kecil di atas judul utama halaman beranda.',
    },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { label: setting.label, description: setting.description },
      create: setting,
    });
  }
  console.log(`  ✓ site_settings (${settings.length} key)`);
}

async function seedMenuItems() {
  const items: Array<{
    id: string;
    label: string;
    url: string;
    icon: string;
    parentId: string | null;
    orderIndex: number;
  }> = [
    { id: 'a1111111-1111-1111-1111-111111111111', label: 'Beranda', url: 'beranda', icon: 'Home', parentId: null, orderIndex: 1 },
    { id: 'b2222222-2222-2222-2222-222222222222', label: 'Profil Sekolah', url: 'profil', icon: 'School', parentId: null, orderIndex: 2 },
    { id: 'c3333333-3333-3333-3333-333333333333', label: 'Program Keahlian', url: 'program', icon: 'BookOpen', parentId: null, orderIndex: 3 },
    { id: 'd4444444-4444-4444-4444-444444444444', label: 'SPMB 2026', url: 'spmb', icon: 'ClipboardList', parentId: null, orderIndex: 4 },
    { id: 'e5555555-5555-5555-5555-555555555555', label: 'Berita & Artikel', url: 'berita', icon: 'FileText', parentId: null, orderIndex: 5 },
    { id: 'b2222222-2222-2222-2222-222222222223', label: 'Profil Umum', url: '#profil', icon: 'Info', parentId: 'b2222222-2222-2222-2222-222222222222', orderIndex: 1 },
    { id: 'b2222222-2222-2222-2222-222222222224', label: 'Visi & Misi', url: 'visimisi', icon: 'Award', parentId: 'b2222222-2222-2222-2222-222222222222', orderIndex: 2 },
  ];

  // Buat parent terlebih dahulu agar FK parent_id terpenuhi.
  const sorted = [...items].sort((a, b) => Number(!!a.parentId) - Number(!!b.parentId));

  for (const item of sorted) {
    await prisma.menuItem.upsert({
      where: { id: item.id },
      update: {},
      create: {
        ...item,
        isVisible: true,
        openInNewTab: false,
      },
    });
  }
  console.log(`  ✓ menu_items (${items.length} item)`);
}

async function seedPageSections() {
  const sections = [
    {
      id: 'a0000000-0000-0000-0000-000000000001',
      sectionType: 'hero',
      orderIndex: 1,
      config: {
        title: 'SMK Negeri 1 Tana Tidung',
        subtitle: 'Unggul, Berkarakter, Berdaya Saing Global',
        background_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070',
      },
    },
    {
      id: 'a0000000-0000-0000-0000-000000000002',
      sectionType: 'profile',
      orderIndex: 2,
      config: {},
    },
    {
      id: 'a0000000-0000-0000-0000-000000000003',
      sectionType: 'programs',
      orderIndex: 3,
      config: {},
    },
    {
      id: 'a0000000-0000-0000-0000-000000000004',
      sectionType: 'spmb',
      orderIndex: 4,
      config: {},
    },
    {
      id: 'a0000000-0000-0000-0000-000000000005',
      sectionType: 'news',
      orderIndex: 5,
      config: {},
    },
    {
      id: 'a0000000-0000-0000-0000-000000000006',
      sectionType: 'faq',
      orderIndex: 6,
      config: {},
    },
  ];

  for (const section of sections) {
    await prisma.pageSection.upsert({
      where: { id: section.id },
      update: {},
      create: { ...section, isVisible: true },
    });
  }
  console.log(`  ✓ page_sections (${sections.length} section)`);
}

async function seedArticles() {
  for (const article of defaultArticlesList) {
    await prisma.article.upsert({
      where: { id: article.id },
      update: {
        category: article.category,
        date: article.date,
        title: article.title,
        summary: article.summary,
        content: article.content,
        imageUrl: article.imageUrl ?? article.image_url ?? '',
        status: 'published',
        customFields: {},
      },
      create: {
        id: article.id,
        category: article.category,
        date: article.date,
        title: article.title,
        summary: article.summary,
        content: article.content,
        imageUrl: article.imageUrl ?? article.image_url ?? '',
        views: article.views ?? 0,
        likes: article.likes ?? 0,
        status: 'published',
        publishedAt: new Date(),
        customFields: {},
      },
    });
  }
  console.log(`  ✓ articles (${defaultArticlesList.length} artikel)`);
}

async function seedPrograms() {
  for (const program of CMS_DATA.programs) {
    const data = {
      name: program.name,
      slug: program.slug,
      tagline: program.tagline,
      desc: program.desc,
      prospects: program.prospects,
      skills: program.skills,
      features: program.features,
      color: program.color,
      lightBg: program.lightBg,
      iconName: program.iconName,
      imgUrl: program.imgUrl,
      status: 'published' as const,
      customFields: {},
    };

    await prisma.program.upsert({
      where: { id: program.id },
      update: data,
      create: {
        id: program.id,
        ...data,
        publishedAt: new Date(),
      },
    });
  }
  console.log(`  ✓ programs (${CMS_DATA.programs.length} program)`);
}

async function seedFaqs() {
  for (const faq of CMS_DATA.faqs) {
    const existing = await prisma.faq.findFirst({ where: { q: faq.q } });
    if (!existing) {
      await prisma.faq.create({ data: { q: faq.q, a: faq.a } });
    }
  }
  console.log(`  ✓ faqs (${CMS_DATA.faqs.length} pertanyaan)`);
}

async function seedSingletonContent() {
  const heroCount = await prisma.heroContent.count();
  if (heroCount === 0) {
    await prisma.heroContent.create({
      data: {
        badgeText: CMS_DATA.hero.badgeText,
        titleLine1: CMS_DATA.hero.titleLine1,
        titleLine2: CMS_DATA.hero.titleLine2,
        description: CMS_DATA.hero.description,
        ctaText: CMS_DATA.hero.ctaText,
        secondaryCtaText: CMS_DATA.hero.secondaryCtaText,
        accreditationGrade: CMS_DATA.hero.accreditationGrade,
        accreditationLabel: CMS_DATA.hero.accreditationLabel,
        bgImageUrl: CMS_DATA.hero.bgImageUrl,
        floatingBadges: CMS_DATA.hero.floatingBadges,
        systemNotice: CMS_DATA.hero.systemNotice,
      },
    });
  }

  const profileCount = await prisma.schoolProfile.count();
  if (profileCount === 0) {
    await prisma.schoolProfile.create({
      data: {
        badgeText: CMS_DATA.profile.badgeText,
        title: CMS_DATA.profile.title,
        paragraphs: CMS_DATA.profile.paragraphs,
        imageUrl: CMS_DATA.profile.imageUrl,
        stats: CMS_DATA.profile.stats,
        benefits: CMS_DATA.profile.benefits,
        videoProfileUrl: CMS_DATA.profile.videoProfileUrl,
        moreInfoButtonText: CMS_DATA.profile.moreInfoButtonText,
        videoButtonText: CMS_DATA.profile.videoButtonText,
      },
    });
  }

  const spmbCount = await prisma.spmbContent.count();
  if (spmbCount === 0) {
    await prisma.spmbContent.create({
      data: {
        badgeText: CMS_DATA.spmb.badgeText,
        title: CMS_DATA.spmb.title,
        targetYear: CMS_DATA.spmb.targetYear,
        officialRegistrationUrl: CMS_DATA.spmb.officialRegistrationUrl,
        freeRegistrationLabel: CMS_DATA.spmb.freeRegistrationLabel,
        freeRegistrationValue: CMS_DATA.spmb.freeRegistrationValue,
        description: CMS_DATA.spmb.description,
        scheduleTitle: CMS_DATA.spmb.scheduleTitle,
        schedules: CMS_DATA.spmb.schedules,
        qrLabel: CMS_DATA.spmb.qrLabel,
        qrSublabel: CMS_DATA.spmb.qrSublabel,
        qrValue: CMS_DATA.spmb.qrValue,
        requirementsTitle: CMS_DATA.spmb.requirementsTitle,
        requirementsSubtitle: CMS_DATA.spmb.requirementsSubtitle,
        documents: CMS_DATA.spmb.documents,
        checkStatusLabel: CMS_DATA.spmb.checkStatusLabel,
        checkStatusNotice: CMS_DATA.spmb.checkStatusNotice,
      },
    });
  }

  const newsCount = await prisma.newsContent.count();
  if (newsCount === 0) {
    await prisma.newsContent.create({
      data: {
        badgeText: CMS_DATA.news.badgeText,
        title: CMS_DATA.news.title,
        description: CMS_DATA.news.description,
        newsletterTitle: CMS_DATA.news.newsletterTitle,
        newsletterDescription: CMS_DATA.news.newsletterDescription,
        newsletterPlaceholder: CMS_DATA.news.newsletterPlaceholder,
        newsletterCta: CMS_DATA.news.newsletterCta,
        newsletterSuccessMessage: CMS_DATA.news.newsletterSuccessMessage,
      },
    });
  }

  const contactCount = await prisma.contactContent.count();
  if (contactCount === 0) {
    await prisma.contactContent.create({
      data: {
        title: CMS_DATA.contact.title,
        address: CMS_DATA.contact.address,
        phone: CMS_DATA.contact.phone,
        email: CMS_DATA.contact.email,
        socials: CMS_DATA.contact.socials,
      },
    });
  }

  console.log('  ✓ hero_content, school_profile, spmb_content, news_content, contact_content');
}

async function main() {
  console.log('🚀 Mulai seeding data awal SMK Negeri 1 Tana Tidung ke MySQL...\n');

  console.log('• Role & akun admin');
  await ensureBaseRoles();
  await ensureDefaultAdmin();

  console.log('• Konfigurasi & navigasi');
  await seedSiteSettings();
  await seedMenuItems();
  await seedPageSections();

  console.log('• Konten');
  await seedArticles();
  await seedPrograms();
  await seedFaqs();
  await seedSingletonContent();

  console.log('\n✅ Seeding selesai!');
  console.log('   Login admin default mengikuti ADMIN_EMAIL / ADMIN_PASSWORD di .env (default: admin@smkn1.sch.id / admin123).');
}

main()
  .catch((err) => {
    console.error('\n❌ Seeding gagal:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
