import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Phone, Mail, MessageCircleQuestion } from 'lucide-react';
import { PageSection } from '../../types';
import { CMS_DATA } from '../../data/cms';
import { SectionHeading } from '../SectionHeading';
import { EASE, Reveal, Stagger, staggerItem } from '../motion/MotionPrimitives';
import { BRAND_LOGOS } from '../BrandLogos.tsx';

interface FaqSectionProps {
  section: PageSection;
  faqs: any[];
}

export function FaqSection({ section, faqs }: FaqSectionProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <section id="faq-section" className="relative overflow-hidden bg-white py-20 sm:py-24">
      <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#1263D6]/5 blur-[90px]" />

      <div className="public-container relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">

          {/* Left: Heading & help card */}
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Tanya Jawab"
              title="Pertanyaan yang Sering Diajukan"
              description="Temukan jawaban cepat seputar pendaftaran, program keahlian, dan kehidupan sekolah di SMK Negeri 1 Tana Tidung."
            />

            <Reveal delay={0.1} className="mt-8 rounded-[26px] border border-slate-200/80 bg-[#F7F9FC] p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#1263D6]">
                  <MessageCircleQuestion className="h-5 w-5" />
                </span>
                <div className="flex items-center gap-1.5" aria-label="Logo layanan pendidikan">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white p-1" title={BRAND_LOGOS.smkn1.name}>
                    <img src={BRAND_LOGOS.smkn1.src} alt={BRAND_LOGOS.smkn1.alt} className="h-full w-full object-contain" loading="lazy" decoding="async" />
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white p-1" title={BRAND_LOGOS.ramah.name}>
                    <img src={BRAND_LOGOS.ramah.src} alt={BRAND_LOGOS.ramah.alt} className="h-full w-full object-contain" loading="lazy" decoding="async" />
                  </span>
                </div>
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#071D36]">Masih butuh bantuan?</h3>
              <p className="mt-1.5 text-xs leading-6 text-slate-500">
                Tim humas SMK Negeri 1 Tana Tidung siap membantu menjawab pertanyaan Anda.
              </p>
              <div className="mt-4 space-y-2.5 text-xs font-semibold text-slate-600">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#F78C2B] shadow-sm">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  {CMS_DATA.contact.phone}
                </div>
                <div className="flex items-center gap-2.5 break-all">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#1263D6] shadow-sm">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  {CMS_DATA.contact.email}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Accordion */}
          <div className="lg:col-span-8">
            <Stagger className="space-y-3.5" amount={0.05} fast>
              {faqs.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <motion.div
                    key={idx}
                    variants={staggerItem}
                    className={`overflow-hidden rounded-[22px] border transition-colors duration-300 ${
                      isOpen
                        ? "border-[#1263D6]/25 bg-white shadow-[0_18px_45px_-30px_rgba(18,99,214,0.55)]"
                        : "border-slate-200/80 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                    >
                      <span className="flex items-start gap-3.5">
                        <span className={`mt-0.5 text-[10px] font-extrabold tabular-nums ${isOpen ? "text-[#1263D6]" : "text-slate-400"}`}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className={`text-[13px] font-bold leading-relaxed sm:text-sm ${isOpen ? "text-[#071D36]" : "text-slate-700"}`}>
                          {faq.q}
                        </span>
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.25, ease: EASE }}
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                          isOpen
                            ? "bg-[#1263D6] text-white"
                            : "border border-slate-200 bg-white text-[#1263D6]"
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-slate-100 px-5 pb-6 pl-[3.1rem] pt-4 text-xs leading-7 text-slate-500 sm:px-6 sm:pl-[3.9rem] sm:text-[13px]">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </Stagger>
          </div>

        </div>
      </div>
    </section>
  );
}
export default FaqSection;
