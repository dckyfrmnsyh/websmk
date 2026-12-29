import React from 'react';
import { Play, Check, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PageSection } from '../../types';
import { CmsIcon } from '../CmsIcon';
import { SectionHeading } from '../SectionHeading';
import { EASE, staggerContainer, staggerContainerFast, staggerItem } from '../motion/MotionPrimitives';

interface ProfileSectionProps {
  section: PageSection;
  profileData: any;
  setCurrentTab: (tab: any) => void;
  setShowVideoModal: (show: boolean) => void;
}

export function ProfileSection({ section, profileData, setCurrentTab, setShowVideoModal }: ProfileSectionProps) {
  const title = section.config?.title || profileData.title;
  const badgeText = section.config?.badge_text || profileData.badgeText;

  return (
    <section id="intro-profile-section" className="relative overflow-hidden border-t border-slate-100 bg-white py-20 sm:py-24">
      <div className="absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-[#1263D6]/5 blur-[90px]" />
      <div className="absolute -right-24 bottom-10 h-64 w-64 rounded-full bg-[#F78C2B]/5 blur-[90px]" />

      <div className="public-container relative">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">

          {/* Left Side: Image with floating stats */}
          <motion.div
            className="relative lg:col-span-5"
            initial={{ opacity: 0, x: -48 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="relative mx-auto w-full max-w-[440px] lg:mx-0">
              {/* Decorative shapes */}
              <div className="absolute -left-5 top-10 hidden h-24 w-24 rounded-[24px] border border-[#F78C2B]/30 bg-[#FFF4E7] sm:block" />
              <div className="absolute -bottom-6 right-2 h-32 w-32 rounded-full border border-dashed border-[#1263D6]/25" />

              <div className="relative overflow-hidden rounded-[32px] bg-[#071D36] p-2 shadow-[0_30px_80px_-35px_rgba(7,29,54,0.65)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[26px]">
                  <motion.img
                    src={profileData.imageUrl}
                    alt="Siswa SMK Negeri 1 Tana Tidung"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                    whileHover={{ scale: 1.06 }}
                    transition={{ type: "spring", stiffness: 200, damping: 24 }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071D36]/90 via-[#071D36]/10 to-[#071D36]/65" />

                  {/* Play button overlay */}
                  <button
                    type="button"
                    onClick={() => setShowVideoModal(true)}
                    aria-label="Tonton video profil sekolah"
                    className="group absolute inset-0 flex items-center justify-center"
                  >
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[#1263D6] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-110">
                      <span className="absolute inset-0 animate-ping rounded-full bg-white/30" />
                      <Play className="relative ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </button>

                  <div className="pointer-events-none absolute left-5 top-20 right-5 text-white sm:left-6 sm:right-auto sm:top-7 sm:max-w-[220px]">
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#FFD977]">
                      Kampus Vokasi
                    </span>
                    <p className="mt-1.5 text-sm font-bold leading-snug">
                      Lingkungan belajar yang aktif, kolaboratif, dan dekat dengan industri.
                    </p>
                  </div>
                </div>
              </div>

              {/* Stats 1 badge */}
              {profileData.stats?.[0] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 14 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: 0.35, duration: 0.5, ease: EASE }}
                  className="absolute -bottom-6 left-3 sm:-left-5"
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-[0_18px_45px_-20px_rgba(7,29,54,0.45)] backdrop-blur-xl"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#1263D6]">
                      <CmsIcon name={profileData.stats[0].iconName} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-lg font-extrabold leading-none text-[#F78C2B]">{profileData.stats[0].number}</div>
                      <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">{profileData.stats[0].label}</div>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Stats 2 badge */}
              {profileData.stats?.[1] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: 14 }}
                  whileInView={{ opacity: 1, scale: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: 0.5, duration: 0.5, ease: EASE }}
                  className="absolute right-2 top-0 sm:-right-4 sm:top-8"
                >
                  <motion.div
                    animate={{ y: [0, 7, 0] }}
                    transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                    className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-[0_18px_45px_-22px_rgba(7,29,54,0.45)] backdrop-blur-xl"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF4E7] text-[#F78C2B]">
                      <CmsIcon name={profileData.stats[1].iconName} className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold leading-none text-[#071D36]">{profileData.stats[1].number}</div>
                      <div className="mt-1 text-[9px] font-semibold text-slate-400">{profileData.stats[1].label}</div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Right Side: Content */}
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={badgeText || "Profil Sekolah"} title={title} />

            <motion.div
              className="mt-6 space-y-6"
              variants={staggerContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              {(profileData.paragraphs || []).map((para: string, idx: number) => (
                <motion.p key={idx} variants={staggerItem} className="text-sm leading-7 text-slate-500">
                  {para}
                </motion.p>
              ))}

              <motion.div variants={staggerContainerFast} className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                {(profileData.benefits || []).map((benefit: any, idx: number) => (
                  <motion.div
                    key={idx}
                    variants={staggerItem}
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-4"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <div>
                      <h4 className="text-[13px] font-extrabold text-[#071D36]">{benefit.title}</h4>
                      <p className="mt-1 text-[11px] leading-5 text-slate-500">{benefit.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div variants={staggerItem} className="flex flex-col gap-3 pt-3 sm:flex-row sm:flex-wrap">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  onClick={() => setCurrentTab("profil")}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#1263D6] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_14px_30px_-14px_rgba(18,99,214,0.75)] transition-colors hover:bg-[#0B51B4]"
                >
                  {profileData.moreInfoButtonText}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  onClick={() => setShowVideoModal(true)}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-xs font-bold text-[#071D36] transition-colors hover:border-[#1263D6]/30 hover:bg-[#EAF3FF]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF4E7] text-[#F78C2B]">
                    <Play className="ml-0.5 h-3 w-3 fill-current" />
                  </span>
                  {profileData.videoButtonText}
                </motion.button>
              </motion.div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
export default ProfileSection;
