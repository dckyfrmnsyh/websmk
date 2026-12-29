import React from 'react';
import { motion } from 'motion/react';
import { PageSection } from '../../types';
import { NewsletterForm } from '../NewsletterForm';
import { Mail, CheckCircle2 } from 'lucide-react';
import { Reveal } from '../motion/MotionPrimitives';
import { BRAND_LOGOS } from '../BrandLogos.tsx';

interface NewsletterSectionProps {
  section: PageSection;
}

export function NewsletterSection({ section }: NewsletterSectionProps) {
  const title = section.config?.title || "Dapatkan Informasi Terbaru Terkini";
  const desc = section.config?.subtitle || "Daftarkan alamat email Anda untuk menerima pemberitahuan kegiatan, prestasi, dan pengumuman resmi SMKN 1 Tana Tidung.";

  return (
    <section className="overflow-hidden bg-white py-16 sm:py-20">
      <div className="public-container">
        <Reveal y={32}>
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#071D36] via-[#0B2E5C] to-[#1263D6] p-7 text-white shadow-[0_35px_80px_-40px_rgba(7,29,54,0.7)] sm:p-10 lg:p-12">
            <div className="public-grid-pattern absolute inset-0 opacity-25" />

            <motion.div
              className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/10 blur-2xl"
              animate={{ scale: [1, 1.2, 1], x: [0, -12, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="pointer-events-none absolute -bottom-16 -left-10 h-60 w-60 rounded-full bg-[#FFC94A]/10 blur-3xl"
              animate={{ x: [0, 22, 0], y: [0, -14, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFD977]">
                  <motion.span
                    animate={{ rotate: [0, -12, 12, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    className="inline-flex"
                  >
                    <Mail className="h-3.5 w-3.5" />
                  </motion.span>
                  Newsletter Langganan
                </span>
                <h3 className="mt-4 text-balance text-2xl font-extrabold tracking-[-0.03em] sm:text-[30px]">
                  {title}
                </h3>
                <p className="mt-3 max-w-xl text-xs leading-6 text-blue-100/75 sm:text-sm">
                  {desc}
                </p>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-semibold text-blue-100/70">
                  {["Info SPMB & beasiswa", "Agenda kegiatan", "Prestasi siswa"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FFD977]" /> {item}
                    </span>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-2.5" aria-label="Logo ekosistem pendidikan">
                  {(["smkn1", "tanatidung", "kaltara", "smkbisa", "bermutu", "ramah"] as const).map((id) => (
                    <span
                      key={id}
                      title={BRAND_LOGOS[id].name}
                      className="flex h-11 w-16 items-center justify-center rounded-xl border border-white/15 bg-white px-2 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.7)]"
                    >
                      <img
                        src={BRAND_LOGOS[id].src}
                        alt={BRAND_LOGOS[id].alt}
                        className="h-6 w-full object-contain"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
export default NewsletterSection;
