import React, { useState } from "react";
import { Menu, X, ChevronDown, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react";
import { CMS_DATA } from "../data/cms";
import { useMenuItems } from "../hooks/useMenuItems";
import { CmsIcon } from "./CmsIcon";
import { BRAND_LOGOS } from "./BrandLogos";
import { EASE, staggerContainer, staggerItem } from "./motion/MotionPrimitives";

interface HeaderProps {
  currentTab: "beranda" | "profil" | "visimisi" | "program" | "spmb" | "berita";
  setCurrentTab: (tab: "beranda" | "profil" | "visimisi" | "program" | "spmb" | "berita") => void;
  onOpenRegisterModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, setCurrentTab, onOpenRegisterModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMobileAccordionId, setOpenMobileAccordionId] = useState<string | null>(null);
  const [hoveredMenuId, setHoveredMenuId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { menuTree } = useMenuItems();

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => setScrolled(latest > 24));

  const openRegistration = () => {
    setCurrentTab("spmb");
    if (CMS_DATA.spmb.officialRegistrationUrl) {
      window.open(CMS_DATA.spmb.officialRegistrationUrl, "_blank", "noopener,noreferrer");
    }
    setMobileMenuOpen(false);
  };

  const handleNavClick = (url: string, newTab: boolean) => {
    const cleanUrl = url.toLowerCase().replace(/^[/#]+/, "");
    const validTabs = ["beranda", "profil", "visimisi", "program", "spmb", "berita"];

    if (newTab) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    if (validTabs.includes(cleanUrl)) {
      setCurrentTab(cleanUrl as any);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (url.startsWith("#")) {
      const element = document.getElementById(url.substring(1));
      if (element) element.scrollIntoView({ behavior: "smooth" });
      else setCurrentTab("beranda");
    } else if (url.startsWith("http")) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      const targetTab = validTabs.find((tab) => cleanUrl.includes(tab));
      if (targetTab) setCurrentTab(targetTab as any);
    }
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    const next = !mobileMenuOpen;
    setMobileMenuOpen(next);
    if (next) {
      const parent = menuTree.find((item) =>
        item.children?.some((sub) => sub.url.toLowerCase().replace(/^[/#]+/, "") === currentTab)
      );
      setOpenMobileAccordionId(parent ? parent.id : null);
    }
  };

  const navButtonClass = (active: boolean) =>
    `relative flex h-10 items-center gap-1.5 rounded-xl px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
      active ? "bg-[#EAF3FF] text-[#1263D6]" : "text-slate-600 hover:bg-slate-50 hover:text-[#071D36]"
    }`;

  return (
    <motion.header
      id="sticky-header"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: EASE }}
      className={`sticky top-0 z-40 w-full border-b bg-white/90 backdrop-blur-xl transition-all duration-300 ${
        scrolled ? "border-slate-200/90 shadow-[0_12px_35px_-22px_rgba(7,29,54,0.45)]" : "border-slate-200/60"
      }`}
    >
      <div
        className={`public-container flex items-center justify-between gap-5 transition-all duration-300 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <button
          type="button"
          className="group flex min-w-0 items-center gap-3 text-left"
          onClick={() => setCurrentTab("beranda")}
          aria-label="Ke halaman beranda"
        >
          <motion.div
            whileHover={{ rotate: -5, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-white p-1.5 shadow-[0_10px_22px_-12px_rgba(18,99,214,0.7)] ring-1 ring-slate-200/80"
          >
            <img
              src={BRAND_LOGOS.smkn1.src}
              alt={BRAND_LOGOS.smkn1.alt}
              className="h-full w-full object-contain"
              draggable={false}
              decoding="async"
            />
            <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-[#FFC94A]" />
          </motion.div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-[12px] font-extrabold uppercase tracking-[-0.025em] text-[#071D36] transition-colors group-hover:text-[#1263D6] sm:text-[14px]">
              {CMS_DATA.general.schoolName}
            </span>
            <span className="mt-1 block text-[8px] font-bold uppercase tracking-[0.15em] text-slate-400 sm:text-[9px]">
              {CMS_DATA.general.province}
            </span>
          </div>
        </button>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
          {menuTree.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const itemCleanUrl = item.url.toLowerCase().replace(/^[/#]+/, "");
            const hasActiveChild =
              hasChildren &&
              item.children!.some((sub) => sub.url.toLowerCase().replace(/^[/#]+/, "") === currentTab);
            const isTabActive = currentTab === itemCleanUrl || hasActiveChild;

            if (!hasChildren) {
              return (
                <button key={item.id} onClick={() => handleNavClick(item.url, item.open_in_new_tab)} className={navButtonClass(isTabActive)}>
                  {item.label}
                  {isTabActive && <motion.span layoutId="nav-active-dot" className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#F78C2B]" />}
                </button>
              );
            }

            const isHovered = hoveredMenuId === item.id;
            return (
              <div
                key={item.id}
                className="relative py-2"
                onMouseEnter={() => setHoveredMenuId(item.id)}
                onMouseLeave={() => setHoveredMenuId(null)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoveredMenuId(null);
                }}
              >
                <button className={navButtonClass(isTabActive)} aria-expanded={isHovered}>
                  {item.label}
                  <motion.span animate={{ rotate: isHovered ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </motion.span>
                  {isTabActive && <motion.span layoutId="nav-active-dot" className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#F78C2B]" />}
                </button>

                <AnimatePresence>
                  {isHovered && (
                    <div className="absolute left-1/2 top-full z-50 w-60 -translate-x-1/2 pt-2">
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.18, ease: EASE }}
                        className="origin-top rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_24px_60px_-24px_rgba(7,29,54,0.35)]"
                      >
                        {item.children?.map((sub, subIdx) => {
                          const subCleanUrl = sub.url.toLowerCase().replace(/^[/#]+/, "");
                          const isSubActive = currentTab === subCleanUrl;
                          return (
                            <motion.button
                              key={sub.id}
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: subIdx * 0.035 }}
                              onClick={() => {
                                handleNavClick(sub.url, sub.open_in_new_tab);
                                setHoveredMenuId(null);
                              }}
                              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition-colors ${
                                isSubActive ? "bg-[#EAF3FF] text-[#1263D6]" : "text-slate-600 hover:bg-slate-50 hover:text-[#071D36]"
                              }`}
                            >
                              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${isSubActive ? "bg-white" : "bg-slate-100"}`}>
                                {sub.icon && <CmsIcon name={sub.icon} className="h-4 w-4" />}
                              </span>
                              <span className="flex-1">{sub.label}</span>
                              <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-slate-300" />
                            </motion.button>
                          );
                        })}
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        <div className="hidden shrink-0 lg:block">
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenRegisterModal}
            className="group inline-flex items-center gap-2 rounded-xl bg-[#F78C2B] px-5 py-3 text-[11px] font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_10px_24px_-10px_rgba(247,140,43,0.8)] transition-colors hover:bg-[#E97C19] cursor-pointer"
          >
            Daftar SPMB
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </motion.button>
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button onClick={onOpenRegisterModal} className="rounded-xl bg-[#F78C2B] px-3.5 py-2.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
            Daftar
          </button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleMobileMenu}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#071D36]"
            aria-label="Buka atau tutup menu navigasi"
            aria-expanded={mobileMenuOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={mobileMenuOpen ? "close" : "open"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.16 }}>
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden border-t border-slate-100 bg-white lg:hidden"
          >
            <motion.div variants={staggerContainer} initial="hidden" animate="show" className="public-container py-4">
              {menuTree.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const itemCleanUrl = item.url.toLowerCase().replace(/^[/#]+/, "");
                const hasActiveChild =
                  hasChildren &&
                  item.children!.some((sub) => sub.url.toLowerCase().replace(/^[/#]+/, "") === currentTab);
                const isTabActive = currentTab === itemCleanUrl || hasActiveChild;
                const isOpen = openMobileAccordionId === item.id;

                if (!hasChildren) {
                  return (
                    <motion.button
                      key={item.id}
                      variants={staggerItem}
                      onClick={() => handleNavClick(item.url, item.open_in_new_tab)}
                      className={`mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold ${
                        isTabActive ? "bg-[#EAF3FF] text-[#1263D6]" : "text-slate-600"
                      }`}
                    >
                      {item.icon && <CmsIcon name={item.icon} className="h-4 w-4" />}
                      {item.label}
                    </motion.button>
                  );
                }

                return (
                  <motion.div key={item.id} variants={staggerItem} className="mb-1">
                    <button
                      onClick={() => setOpenMobileAccordionId((prev) => (prev === item.id ? null : item.id))}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm font-semibold ${
                        isTabActive ? "bg-[#EAF3FF] text-[#1263D6]" : "text-slate-600"
                      }`}
                      aria-expanded={isOpen}
                    >
                      <span className="flex items-center gap-3">
                        {item.icon && <CmsIcon name={item.icon} className="h-4 w-4" />}
                        {item.label}
                      </span>
                      <motion.span animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown className="h-4 w-4" /></motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="ml-6 mt-1 space-y-1 border-l-2 border-slate-100 pl-3">
                            {item.children?.map((sub) => {
                              const isSubActive = currentTab === sub.url.toLowerCase().replace(/^[/#]+/, "");
                              return (
                                <button
                                  key={sub.id}
                                  onClick={() => handleNavClick(sub.url, sub.open_in_new_tab)}
                                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                    isSubActive
                                      ? "bg-[#EAF3FF] text-[#1263D6]"
                                      : "text-slate-500 hover:bg-slate-50 hover:text-[#1263D6]"
                                  }`}
                                >
                                  {sub.icon && <CmsIcon name={sub.icon} className="h-3.5 w-3.5" />}
                                  {sub.label}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
              <motion.button variants={staggerItem} onClick={openRegistration} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F78C2B] py-3.5 text-xs font-extrabold uppercase tracking-wide text-white">
                Daftar Online Sekarang <ArrowUpRight className="h-4 w-4" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
