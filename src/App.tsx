import React, { useState, useEffect } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Check,
  Sparkles,
  Award,
  CheckCircle2,
} from "lucide-react";

import { ProgramDetail, Article } from "./types";
import { CMS_DATA } from "./data/cms";
import { useArticles } from "./hooks/useArticles";
import { usePrograms } from "./hooks/usePrograms";
import { useFAQ } from "./hooks/useFAQ";
import { useSchoolProfile } from "./hooks/useSchoolProfile";
import { useHeroContent } from "./hooks/useHeroContent";
import { useSpmbContent } from "./hooks/useSpmbContent";
import { useNewsContent } from "./hooks/useNewsContent";
import { usePageSections } from "./hooks/usePageSections";

// Modular Subcomponents
import { CmsIcon } from "./components/CmsIcon";
import { Toast } from "./components/Toast";
import { ModalVideo } from "./components/ModalVideo";
import { ModalArticle } from "./components/ModalArticle";
import { ModalProgram } from "./components/ModalProgram";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { PageIntro } from "./components/PageIntro";
import { SectionHeading } from "./components/SectionHeading";

// Section Components for Page Builder Registry
import { HeroSection } from "./components/sections/HeroSection";
import { ProfileSection } from "./components/sections/ProfileSection";
import { ProgramsSection } from "./components/sections/ProgramsSection";
import { SpmbSection } from "./components/sections/SpmbSection";
import { NewsSection } from "./components/sections/NewsSection";
import { FaqSection } from "./components/sections/FaqSection";
import { NewsletterSection } from "./components/sections/NewsletterSection";
import { CustomHtmlSection } from "./components/sections/CustomHtmlSection";

// Motion primitives
import {
  EASE,
  ScrollProgress,
  Stagger,
  staggerItem,
} from "./components/motion/MotionPrimitives";

export default function App() {
  // --- States ---
  const [currentTab, setCurrentTab] = useState<"beranda" | "profil" | "visimisi" | "program" | "spmb" | "berita">("beranda");

  // Interactive Modals
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramDetail | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const { hero } = useHeroContent();
  const { spmb } = useSpmbContent();
  const { news } = useNewsContent();
  const { profile } = useSchoolProfile();
  const { programs } = usePrograms();
  const { articles } = useArticles();
  const { faqs } = useFAQ();
  const { sections, loading: sectionsLoading } = usePageSections({ publicOnly: true });

  // Kembali ke atas halaman saat berpindah tab
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [currentTab]);

  return (
    <MotionConfig reducedMotion="user">
      <div id="smk-portal" className="flex min-h-screen flex-col justify-between overflow-x-clip bg-[#F7F9FC] font-sans text-[#14263D] selection:bg-[#FFC94A] selection:text-[#071D36]">

        {/* Indikator progres scroll di paling atas */}
        <ScrollProgress />

        {/* 1. HEADER & NAVBAR */}
        <Header
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          onOpenRegisterModal={() => {
            if (spmb.officialRegistrationUrl) {
              window.open(spmb.officialRegistrationUrl, "_blank", "noopener,noreferrer");
            } else {
              setCurrentTab("spmb");
            }
          }}
        />

        {/* Konten utama dengan transisi antar halaman */}
        <AnimatePresence mode="wait">
          <motion.main
            key={currentTab}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex-1 bg-[#F7F9FC]"
          >
            {/* Dynamic Page Sections based on Page Builder order and visibility */}
            {currentTab === "beranda" && (
              sectionsLoading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex min-h-[520px] flex-col items-center justify-center gap-5"
                >
                  <div className="relative flex h-14 w-14 items-center justify-center">
                    <motion.span
                      className="absolute inset-0 rounded-full border-[3px] border-[#1263D6]/15 border-t-[#1263D6]"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                    />
                    <img
                      src="/logos/logo-smkn1.png"
                      alt="Logo SMK Negeri 1 Tana Tidung"
                      className="h-7 w-7 object-contain"
                    />
                  </div>
                  <motion.span
                    animate={{ opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400"
                  >
                    Memuat Tata Letak Portal...
                  </motion.span>
                </motion.div>
              ) : (
                sections.map((sec) => {
                  if (!sec.is_visible) return null;
                  switch (sec.section_type) {
                    case 'hero':
                      return (
                        <React.Fragment key={sec.id}>
                          <HeroSection section={sec} heroData={hero} spmbData={spmb} setCurrentTab={setCurrentTab} />
                          <FeaturesSection />
                        </React.Fragment>
                      );
                    case 'profile':
                      return <ProfileSection key={sec.id} section={sec} profileData={profile} setCurrentTab={setCurrentTab} setShowVideoModal={setShowVideoModal} />;
                    case 'programs':
                      return <ProgramsSection key={sec.id} section={sec} programs={programs} onSelectProgram={setSelectedProgram} />;
                    case 'spmb':
                      return <SpmbSection key={sec.id} section={sec} spmbData={spmb} setCurrentTab={setCurrentTab} />;
                    case 'news':
                      return <NewsSection key={sec.id} section={sec} articles={articles} newsData={news} onSelectArticle={setSelectedArticle} />;
                    case 'faq':
                      return <FaqSection key={sec.id} section={sec} faqs={faqs} />;
                    case 'newsletter':
                      return <NewsletterSection key={sec.id} section={sec} />;
                    case 'custom_html':
                      return <CustomHtmlSection key={sec.id} section={sec} />;
                    default:
                      return null;
                  }
                })
              )
            )}

            {/* Profil page */}
            {currentTab === "profil" && (
              <>
                <PageIntro
                  eyebrow="Profil Sekolah"
                  title="Mengenal SMK Negeri 1 Tana Tidung"
                  description="Lembaga pendidikan vokasi yang tumbuh bersama industri, membentuk lulusan berkarakter, adaptif, dan kompeten."
                  current="Profil Sekolah"
                />
                <ProfileSection
                  section={{ id: 'tab-profile', section_type: 'profile', order_index: 0, is_visible: true, config: null }}
                  profileData={profile}
                  setCurrentTab={setCurrentTab}
                  setShowVideoModal={setShowVideoModal}
                />
              </>
            )}

            {/* Visi Misi page */}
            {currentTab === "visimisi" && (
              <>
                <PageIntro
                  eyebrow={CMS_DATA.visionMission.badgeText}
                  title={CMS_DATA.visionMission.title}
                  description={CMS_DATA.visionMission.subtitle}
                  current="Visi & Misi"
                />
                <section id="vision-mission-section" className="relative overflow-hidden bg-[#F7F9FC] py-20 sm:py-24">
                  <div className="public-grid-pattern absolute inset-0 opacity-50" />
                  <div className="public-container relative">
                    <Stagger className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3" amount={0.15}>
                      {/* Card 1: Visi */}
                      <motion.article
                        variants={staggerItem}
                        whileHover={{ y: -8 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        className="flex h-full flex-col rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-[0_16px_50px_-34px_rgba(7,29,54,0.45)] transition-shadow duration-300 hover:shadow-[0_24px_55px_-30px_rgba(7,29,54,0.35)] sm:p-8"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF4E7] text-[#E97C19]">
                            <Sparkles className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-200">01</span>
                        </div>
                        <h3 className="mt-6 text-lg font-extrabold uppercase tracking-[0.04em] text-[#071D36]">
                          {CMS_DATA.visionMission.vision.title}
                        </h3>
                        <p className="mt-4 flex-1 text-[13px] italic leading-7 text-slate-500">
                          "{CMS_DATA.visionMission.vision.text}"
                        </p>
                        <div className="mt-7 border-t border-slate-100 pt-5">
                          <div className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                            {CMS_DATA.visionMission.vision.cultureTitle}
                          </div>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {CMS_DATA.visionMission.vision.values.map((val) => (
                              <span key={val} className="rounded-lg bg-[#FFF4E7] px-2.5 py-1 text-[10px] font-bold text-[#E97C19]">
                                {val}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.article>

                      {/* Card 2: Motto */}
                      <motion.article
                        variants={staggerItem}
                        whileHover={{ y: -8 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        className="flex h-full flex-col rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-[0_16px_50px_-34px_rgba(7,29,54,0.45)] transition-shadow duration-300 hover:shadow-[0_24px_55px_-30px_rgba(7,29,54,0.35)] sm:p-8"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#1263D6]">
                            <Award className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-200">02</span>
                        </div>
                        <h3 className="mt-6 text-lg font-extrabold uppercase tracking-[0.04em] text-[#071D36]">
                          {CMS_DATA.visionMission.motto.title}
                        </h3>
                        <div className="mt-5 flex-1 space-y-4">
                          {CMS_DATA.visionMission.motto.points.map((pt, ptIdx) => (
                            <div key={ptIdx} className="flex items-start gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF3FF] text-xs font-extrabold text-[#1263D6]">
                                {pt.num}
                              </span>
                              <p className="text-xs font-bold leading-6 text-slate-700">{pt.text}</p>
                            </div>
                          ))}
                        </div>
                        {CMS_DATA.visionMission.motto.cultureNotice && (
                          <div className="mt-7 border-t border-slate-100 pt-5">
                            <span className="inline-flex rounded-lg bg-[#EAF3FF] px-2.5 py-1 text-[10px] font-bold text-[#1263D6]">
                              {CMS_DATA.visionMission.motto.cultureNotice}
                            </span>
                          </div>
                        )}
                      </motion.article>

                      {/* Card 3: Misi */}
                      <motion.article
                        variants={staggerItem}
                        whileHover={{ y: -8 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        className="flex h-full flex-col rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-[0_16px_50px_-34px_rgba(7,29,54,0.45)] transition-shadow duration-300 hover:shadow-[0_24px_55px_-30px_rgba(7,29,54,0.35)] sm:p-8"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                            <CheckCircle2 className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-200">03</span>
                        </div>
                        <h3 className="mt-6 text-lg font-extrabold uppercase tracking-[0.04em] text-[#071D36]">
                          {CMS_DATA.visionMission.mission.title}
                        </h3>
                        <ul className="mt-5 flex-1 space-y-3.5">
                          {CMS_DATA.visionMission.mission.points.map((pt, ptIdx) => (
                            <li key={ptIdx} className="flex items-start gap-2.5 text-xs leading-6 text-slate-600">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                <Check className="h-3 w-3" strokeWidth={3} />
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                        {CMS_DATA.visionMission.mission.approvalNotice && (
                          <div className="mt-7 border-t border-slate-100 pt-5 text-[10px] font-semibold text-slate-400">
                            {CMS_DATA.visionMission.mission.approvalNotice}
                          </div>
                        )}
                      </motion.article>
                    </Stagger>
                  </div>
                </section>
              </>
            )}

            {/* Program Keahlian page */}
            {currentTab === "program" && (
              <ProgramsSection
                section={{ id: 'tab-programs', section_type: 'programs', order_index: 0, is_visible: true, config: null }}
                programs={programs}
                onSelectProgram={setSelectedProgram}
              />
            )}

            {/* SPMB page */}
            {currentTab === "spmb" && (
              <SpmbSection
                section={{ id: 'tab-spmb', section_type: 'spmb', order_index: 0, is_visible: true, config: null }}
                spmbData={spmb}
                setCurrentTab={setCurrentTab}
              />
            )}

            {/* Berita page */}
            {currentTab === "berita" && (
              <NewsSection
                section={{ id: 'tab-news', section_type: 'news', order_index: 0, is_visible: true, config: null }}
                articles={articles}
                newsData={news}
                onSelectArticle={setSelectedArticle}
              />
            )}
          </motion.main>
        </AnimatePresence>

        {/* FOOTER */}
        <Footer
          setCurrentTab={setCurrentTab}
          onShowToast={showToast}
        />

        {/* ======================================= */}
        {/* --- MODALS & LIGHTBOXES --- */}
        {/* ======================================= */}

        <AnimatePresence>
          {showVideoModal && (
            <ModalVideo
              isOpen={showVideoModal}
              onClose={() => setShowVideoModal(false)}
              videoUrl={profile?.videoProfileUrl}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedProgram && (
            <ModalProgram
              program={selectedProgram}
              onClose={() => setSelectedProgram(null)}
              onRegister={() => {
                setSelectedProgram(null);
                if (spmb.officialRegistrationUrl) {
                  window.open(spmb.officialRegistrationUrl, "_blank", "noopener,noreferrer");
                }
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedArticle && (
            <ModalArticle
              article={selectedArticle}
              onClose={() => setSelectedArticle(null)}
            />
          )}
        </AnimatePresence>

        {/* TOAST NOTIFICATION */}
        <AnimatePresence>
          {toastMessage && (
            <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
          )}
        </AnimatePresence>

      </div>
    </MotionConfig>
  );
}

function FeaturesSection() {
  const colorMap: Record<string, { tile: string; line: string }> = {
    orange: { tile: "bg-[#FFF4E7] text-[#E97C19]", line: "bg-[#F78C2B]" },
    blue: { tile: "bg-[#EAF3FF] text-[#1263D6]", line: "bg-[#1263D6]" },
    green: { tile: "bg-emerald-50 text-emerald-600", line: "bg-emerald-500" },
    pink: { tile: "bg-rose-50 text-rose-500", line: "bg-rose-400" },
  };

  return (
    <section id="features-section" className="relative overflow-hidden border-t border-slate-100 bg-white py-20 sm:py-24">
      <div className="public-container">
        <SectionHeading
          align="center"
          eyebrow="Kenapa Memilih Kami?"
          title="Keunggulan Pembelajaran di SMKN 1"
          description="Kurikulum terpadu yang dirancang khusus untuk mempercepat penyerapan lulusan ke dunia kerja internasional dan perguruan tinggi favorit."
        />

        <Stagger className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" amount={0.15}>
          {CMS_DATA.features.map((feat, idx) => {
            const colors = colorMap[feat.colorType] || colorMap.blue;
            return (
              <motion.article
                key={feat.id}
                variants={staggerItem}
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="group flex h-full flex-col rounded-[26px] border border-slate-200/80 bg-white p-7 shadow-[0_16px_50px_-34px_rgba(7,29,54,0.4)] transition-shadow duration-300 hover:shadow-[0_24px_55px_-30px_rgba(7,29,54,0.35)]"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors.tile} transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}>
                    <CmsIcon name={feat.iconName} className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-200">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-[17px] font-extrabold leading-snug tracking-[-0.02em] text-[#071D36]">
                  {feat.title}
                </h3>
                <p className="mt-3 text-xs leading-6 text-slate-500">
                  {feat.description}
                </p>
                <div className="mt-auto pt-7">
                  <div className={`h-[3px] w-10 rounded-full ${colors.line} transition-all duration-300 group-hover:w-16`} />
                </div>
              </motion.article>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
