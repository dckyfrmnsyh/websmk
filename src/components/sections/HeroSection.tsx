import React, { useRef } from 'react';
import { Sparkles, Award, GraduationCap, ArrowRight, ArrowUpRight, CheckCircle2, Users, BookOpen, BriefcaseBusiness } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { PageSection } from '../../types';
import { CmsIcon } from '../CmsIcon';
import { EASE, staggerContainer, staggerItem } from '../motion/MotionPrimitives';
import { BRAND_LOGOS, getBrandLogoForBadge, type BrandLogoId } from '../BrandLogos.tsx';

interface HeroSectionProps {
  section: PageSection;
  heroData: any;
  spmbData: any;
  setCurrentTab: (tab: any) => void;
}

const highlights = [
  { icon: BookOpen, label: 'Program Keahlian', value: '4 Pilihan', accent: 'bg-blue-50 text-[#1263D6]' },
  { icon: Users, label: 'Mitra Industri', value: '10+ Aktif', accent: 'bg-orange-50 text-[#E97C19]' },
  { icon: BriefcaseBusiness, label: 'Pembelajaran', value: 'Berbasis Proyek', accent: 'bg-emerald-50 text-emerald-600' },
];

const heroInstitutionLogos: { id: BrandLogoId; caption: string }[] = [
  { id: 'smkn1', caption: 'Sekolah' },
  { id: 'tanatidung', caption: 'Pemkab Tana Tidung' },
  { id: 'kaltara', caption: 'Provinsi Kaltara' },
  { id: 'smkbisa', caption: 'SMK Bisa Hebat' },
  { id: 'bermutu', caption: 'Pendidikan Bermutu' },
  { id: 'ramah', caption: 'Kemendikdasmen RAMAH' },
];

export function HeroSection({ section, heroData, spmbData, setCurrentTab }: HeroSectionProps) {
  const bgImageUrl = heroData.bgImageUrl || heroData.bg_image_url || "";
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  return (
    <motion.section ref={sectionRef} id="hero-section" className="relative overflow-hidden bg-[#F7F9FC]">
      <div className="public-grid-pattern absolute inset-0 opacity-60" />
      <motion.div className="absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#1263D6]/10 blur-[100px]" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 12, repeat: Infinity }} />
      <motion.div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#F78C2B]/10 blur-[100px]" animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 14, repeat: Infinity }} />

      <div className="public-container relative pb-12 pt-12 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <motion.div className="lg:col-span-6" variants={staggerContainer} initial="hidden" animate="show">
            <motion.div variants={staggerItem} className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#1263D6]/15 bg-white px-3 py-2 shadow-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF4E7] text-[#E97C19]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#1263D6] sm:text-[10px]">
                {heroData.badgeText}
              </span>
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500" />
            </motion.div>

            <motion.h1 variants={staggerItem} className="mt-7 text-balance text-[42px] font-extrabold leading-[1.08] tracking-[-0.055em] text-[#071D36] sm:text-[58px] lg:text-[64px] xl:text-[68px]">
              {heroData.titleLine1}
              <span className="relative mt-1 block w-fit text-[#1263D6]">
                {heroData.titleLine2}
                <svg className="absolute -bottom-3 left-0 w-full text-[#F78C2B]" viewBox="0 0 400 18" fill="none" aria-hidden="true">
                  <motion.path d="M4 12C95 4 245 4 396 8" stroke="currentColor" strokeWidth="7" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 0.8, ease: EASE }} />
                </svg>
              </span>
            </motion.h1>

            <motion.p variants={staggerItem} className="mt-8 max-w-xl text-[15px] leading-8 text-slate-500 sm:text-base">
              {heroData.description}
            </motion.p>

            <motion.div variants={staggerItem} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setCurrentTab("spmb");
                  if (spmbData.officialRegistrationUrl) window.open(spmbData.officialRegistrationUrl, "_blank", "noopener,noreferrer");
                }}
                className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#1263D6] px-6 py-4 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_16px_35px_-15px_rgba(18,99,214,0.75)] transition-colors hover:bg-[#0B51B4]"
              >
                <GraduationCap className="h-5 w-5" />
                {heroData.ctaText}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.button>
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setCurrentTab("program")}
                className="group inline-flex items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-xs font-bold text-[#071D36] shadow-sm transition-colors hover:border-[#1263D6]/30 hover:bg-[#EAF3FF]"
              >
                {heroData.secondaryCtaText}
                <ArrowRight className="h-4 w-4 text-[#F78C2B] transition-transform group-hover:translate-x-1" />
              </motion.button>
            </motion.div>

            <motion.div variants={staggerItem} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-slate-500">
              {['Berstandar industri', 'Sertifikasi kompetensi', 'Berkarakter'].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {item}
                </span>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            className="relative lg:col-span-6 lg:pl-6"
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.2, ease: EASE }}
          >
            <div className="absolute -right-3 -top-3 h-28 w-28 rounded-[28px] border border-[#F78C2B]/30 bg-[#FFF4E7]" />
            <div className="absolute -bottom-4 -left-3 h-32 w-32 rounded-full border border-dashed border-[#1263D6]/30" />

            <motion.div style={{ y: bgY }} className="relative overflow-hidden rounded-[32px] bg-[#071D36] p-2 shadow-[0_30px_80px_-35px_rgba(7,29,54,0.65)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] sm:aspect-[5/4] lg:aspect-[4/3] xl:aspect-[5/4]">
                <motion.img
                  src={bgImageUrl}
                  alt="Lingkungan belajar SMK Negeri 1 Tana Tidung"
                  style={{ scale: imageScale }}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1 }}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071D36]/85 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-7">
                  <div className="mb-3 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-blue-100/80">
                    <span className="h-px w-6 bg-[#FFC94A]" /> Sekolah Vokasi Masa Depan
                  </div>
                  <p className="max-w-sm text-lg font-bold leading-snug sm:text-xl">Belajar, berkarya, dan siap melangkah ke dunia profesional.</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: 15 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: 0.65, duration: 0.45, ease: EASE }}
              className="absolute -right-2 top-6 sm:-right-4"
            >
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-3.5 shadow-[0_18px_40px_-16px_rgba(7,29,54,0.4)] backdrop-blur-xl sm:p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4E7] text-[#E97C19]"><Award className="h-5 w-5" /></span>
                <div>
                  <div className="text-[8px] font-extrabold uppercase tracking-[0.15em] text-slate-400">{heroData.accreditationLabel}</div>
                  <div className="mt-0.5 text-xs font-extrabold text-[#071D36]">{heroData.accreditationGrade}</div>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.45 }}
              className="absolute -bottom-5 left-4 right-4 sm:-bottom-6 sm:left-8 sm:right-auto"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/95 px-4 py-3 shadow-[0_18px_45px_-20px_rgba(7,29,54,0.45)] backdrop-blur-xl">
                <div className="flex -space-x-2">
                  {(heroData.floatingBadges || []).map((badge: any, index: number) => {
                    const logo = getBrandLogoForBadge(badge.text, badge.iconName);
                    if (logo) {
                      return (
                        <span
                          key={index}
                          title={badge.text || logo.name}
                          className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-white p-1 shadow-[0_8px_18px_-10px_rgba(7,29,54,0.5)]"
                        >
                          <img
                            src={logo.src}
                            alt={badge.text ? `${logo.alt} – ${badge.text}` : logo.alt}
                            className="h-full w-full object-contain"
                            loading="eager"
                            decoding="async"
                            draggable={false}
                          />
                        </span>
                      );
                    }
                    return (
                      <span key={index} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#EAF3FF] text-[#1263D6]">
                        <CmsIcon name={badge.iconName} className="h-3.5 w-3.5" />
                      </span>
                    );
                  })}
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-[#071D36]">Didukung mitra resmi</div>
                  <div className="mt-0.5 text-[9px] text-slate-400">
                    {(heroData.floatingBadges || []).length > 0
                      ? heroData.floatingBadges.map((b: any) => b.text).filter(Boolean).join(' • ')
                      : 'Pemkab • Provinsi • Dunia industri'}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.55, ease: EASE }}
          className="mt-20 grid overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_18px_55px_-35px_rgba(7,29,54,0.4)] sm:grid-cols-3 lg:mt-24"
        >
          {highlights.map((item, index) => (
            <div key={item.label} className={`flex items-center gap-4 px-6 py-5 sm:px-7 ${index > 0 ? 'border-t border-slate-100 sm:border-l sm:border-t-0' : ''}`}>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.accent}`}>
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">{item.label}</div>
                <div className="mt-1 text-sm font-extrabold text-[#071D36]">{item.value}</div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Strip logo institusi: sekolah, pemkab, provinsi, SMK Bisa, dan kementerian */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.55, ease: EASE }}
          className="mt-6 flex flex-col gap-4 rounded-[24px] border border-slate-200/70 bg-white/85 px-5 py-5 shadow-[0_16px_45px_-38px_rgba(7,29,54,0.45)] backdrop-blur sm:px-7 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="hidden h-10 w-1 rounded-full bg-gradient-to-b from-[#1263D6] to-[#F78C2B] sm:block" />
            <div>
              <div className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#1263D6]">
                Jejaring Resmi &amp; Mitra
              </div>
              <p className="mt-1 max-w-md text-[11px] leading-5 text-slate-500">
                SMK Negeri 1 Tana Tidung berjalan dalam ekosistem pendidikan daerah dan nasional.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
            {heroInstitutionLogos.map((logo) => (
              <div
                key={logo.id}
                title={BRAND_LOGOS[logo.id].name}
                className="flex h-[82px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200/70 bg-white px-2 py-2.5 text-center shadow-sm transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#1263D6]/25"
              >
                <img
                  src={BRAND_LOGOS[logo.id].src}
                  alt={BRAND_LOGOS[logo.id].alt}
                  className="h-9 w-full max-w-[82px] object-contain"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
                <span className="w-full text-[7.5px] font-bold uppercase leading-[1.25] tracking-[0.06em] text-slate-400">
                  {logo.caption}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}

export default HeroSection;
