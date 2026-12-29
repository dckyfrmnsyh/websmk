import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Award,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PageSection } from '../../types';
import { BRAND_LOGOS } from '../BrandLogos.tsx';
import {
  EASE,
  staggerContainer,
  staggerContainerFast,
  staggerItem,
} from '../motion/MotionPrimitives';

interface SpmbSectionProps {
  section: PageSection;
  spmbData: any;
  setCurrentTab: (tab: any) => void;
}

export function SpmbSection({ section, spmbData, setCurrentTab }: SpmbSectionProps) {
  const targetYear = section.config?.year || spmbData.targetYear;
  const badgeText = section.config?.badge_text || spmbData.badgeText;
  const [qrOpen, setQrOpen] = useState(false);

  const openRegistration = () => {
    if (spmbData.officialRegistrationUrl) {
      window.open(spmbData.officialRegistrationUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section id="spmb-section" className="relative overflow-hidden bg-[#071D36] py-20 text-white sm:py-24">
      {/* Background layers */}
      <div className="public-grid-pattern absolute inset-0 opacity-30" />
      <motion.div
        className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-[#1263D6]/40 blur-[110px]"
        animate={{ y: [0, -26, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-[#F78C2B]/20 blur-[110px]"
        animate={{ y: [0, 22, 0], x: [0, 16, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="public-container relative z-10">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">

          {/* Left Column: Admission details */}
          <motion.div
            className="flex flex-col text-left lg:col-span-6"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
          >
            <motion.div
              variants={staggerItem}
              className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFD977] backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{badgeText}</span>
            </motion.div>

            <motion.h2
              variants={staggerItem}
              className="mt-6 text-balance text-[34px] font-extrabold leading-[1.1] tracking-[-0.04em] text-white sm:text-[42px] lg:text-[46px]"
            >
              {spmbData.title}
              <span className="mt-1 block">
                Tahun Pelajaran <span className="text-[#FFC94A]">{targetYear}</span>
              </span>
            </motion.h2>

            <motion.p variants={staggerItem} className="mt-5 max-w-xl text-sm leading-7 text-blue-100/75">
              {spmbData.description}
            </motion.p>

            {/* Free registration highlight */}
            <motion.div
              variants={staggerItem}
              className="mt-7 flex max-w-md items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-100/60">
                  {spmbData.freeRegistrationLabel}
                </div>
                <div className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-[#FFD977]">
                  {spmbData.freeRegistrationValue}
                </div>
              </div>
              <motion.div
                animate={{ rotate: [0, 8, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/15 text-emerald-300"
              >
                <Award className="h-6 w-6" />
              </motion.div>
            </motion.div>

            {/* Schedule */}
            <motion.div variants={staggerItem} className="mt-8">
              <h4 className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFD977]">
                <Calendar className="h-4 w-4" /> {spmbData.scheduleTitle}
              </h4>

              <motion.div
                variants={staggerContainerFast}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {(spmbData.schedules || []).map((sch: any, schIdx: number) => (
                  <motion.div
                    key={schIdx}
                    variants={staggerItem}
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-sm"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-blue-100/55">{sch.phase}</div>
                    <div className={`mt-1.5 text-xs font-bold leading-snug ${sch.colorClass || "text-white"}`}>
                      {sch.dateRange}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* CTA & QR */}
            <motion.div variants={staggerItem} className="mt-8 flex flex-wrap items-center gap-4">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                onClick={openRegistration}
                className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F78C2B] px-6 py-4 text-xs font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_16px_35px_-15px_rgba(247,140,43,0.8)] transition-colors hover:bg-[#E97C19]"
              >
                Daftar di Web Resmi
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.button>

              <div
                className="relative flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 pr-4 backdrop-blur-sm"
                onMouseEnter={() => setQrOpen(true)}
                onMouseLeave={() => setQrOpen(false)}
              >
                <div className="h-11 w-11 shrink-0 rounded-xl bg-white p-1">
                  <div className="flex h-full w-full flex-wrap bg-slate-100 p-0.5">
                    <div className="h-1/2 w-1/2 bg-[#071D36]"></div>
                    <div className="h-1/2 w-1/2 bg-white"></div>
                    <div className="h-1/2 w-1/2 bg-white"></div>
                    <div className="h-1/2 w-1/2 bg-[#071D36]"></div>
                  </div>
                </div>
                <div className="leading-tight">
                  <span className="block text-[9px] font-extrabold tracking-wide text-[#FFD977]">{spmbData.qrLabel}</span>
                  <span className="block text-[10px] text-blue-100/70">{spmbData.qrSublabel}</span>
                </div>

                <AnimatePresence>
                  {qrOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.92, x: "-50%" }}
                      animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
                      exit={{ opacity: 0, y: 8, scale: 0.94, x: "-50%" }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="pointer-events-none absolute bottom-16 left-1/2 z-20 flex w-44 flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-[#071D36] shadow-2xl"
                    >
                      <div className="flex h-32 w-32 flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-3">
                        <div className="h-1/2 w-1/2 border-2 border-white bg-[#071D36]"></div>
                        <div className="h-1/2 w-1/2 bg-white"></div>
                        <div className="h-1/2 w-1/2 bg-white"></div>
                        <div className="h-1/2 w-1/2 border-2 border-white bg-[#071D36]"></div>
                      </div>
                      <span className="text-center text-[10px] font-bold">{spmbData.qrValue}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Requirements Card */}
          <motion.div
            className="flex flex-col justify-between rounded-[32px] bg-white p-6 text-[#071D36] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.65)] sm:p-8 lg:col-span-6 lg:p-9"
            initial={{ opacity: 0, x: 48 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF3FF] px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#1263D6]">
                    <FileText className="h-3 w-3" /> Persyaratan
                  </span>
                  <h3 className="mt-3 text-[22px] font-extrabold tracking-[-0.025em] text-[#071D36]">
                    {spmbData.requirementsTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">{spmbData.requirementsSubtitle}</p>
                </div>
                <div className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-label="Logo resmi pendukung SPMB">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm" title="Lambang Kabupaten Tana Tidung">
                    <img
                      src={BRAND_LOGOS.tanatidung.src}
                      alt={BRAND_LOGOS.tanatidung.alt}
                      className="h-full w-full object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm" title="Lambang Provinsi Kalimantan Utara">
                    <img
                      src={BRAND_LOGOS.kaltara.src}
                      alt={BRAND_LOGOS.kaltara.alt}
                      className="h-full w-full object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>
              </div>

              <motion.div
                className="mt-5 space-y-3"
                variants={staggerContainerFast}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
              >
                {(spmbData.documents || []).map((doc: string, docIdx: number) => (
                  <motion.div
                    key={docIdx}
                    variants={staggerItem}
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors hover:border-[#1263D6]/20 hover:bg-[#EAF3FF]/60"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[10px] font-extrabold text-[#1263D6] shadow-sm">
                      {String(docIdx + 1).padStart(2, '0')}
                    </div>
                    <span className="flex-1 text-xs font-semibold leading-relaxed text-slate-700">{doc}</span>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.2, duration: 0.55, ease: EASE }}
              className="mt-7 space-y-4 rounded-2xl border border-blue-100 bg-[#EAF3FF] p-5 text-left sm:p-6"
            >
              <p className="text-xs leading-6 text-slate-600">
                Penerimaan Siswa Baru diselenggarakan secara terpusat melalui sistem PPDB Online Provinsi Kalimantan Utara. Klik tombol di bawah untuk menuju halaman pendaftaran resmi.
              </p>

              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={openRegistration}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#071D36] px-4 py-3.5 text-xs font-extrabold text-white shadow-lg transition-colors hover:bg-[#1263D6]"
              >
                <span>Kunjungi Website Pendaftaran Resmi</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

export default SpmbSection;
