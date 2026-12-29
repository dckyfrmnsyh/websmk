import React from "react";
import {
  MapPin,
  Phone,
  Mail,
  Lock,
  ArrowUpRight,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Globe,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { CMS_DATA } from "../data/cms";
import { Stagger, staggerItem } from "./motion/MotionPrimitives";
import { BRAND_LOGOS, type BrandLogoId } from "./BrandLogos.tsx";

const partnerLogos: { id: BrandLogoId; label: string }[] = [
  { id: "tanatidung", label: "Pemkab Tana Tidung" },
  { id: "kaltara", label: "Provinsi Kalimantan Utara" },
  { id: "smkbisa", label: "SMK Bisa Hebat" },
  { id: "bermutu", label: "Pendidikan Bermutu Untuk Semua" },
  { id: "ramah", label: "Kemendikdasmen RAMAH" },
];

interface FooterProps {
  setCurrentTab: (tab: "beranda" | "profil" | "visimisi" | "program" | "spmb" | "berita") => void;
  onShowToast: (message: string) => void;
}

const socialIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
};

const quickLinks: { label: string; tab: "beranda" | "profil" | "visimisi" | "program" }[] = [
  { label: "Beranda Utama", tab: "beranda" },
  { label: "Profil Sekolah", tab: "profil" },
  { label: "Visi & Misi", tab: "visimisi" },
  { label: "Program Keahlian", tab: "program" },
];

export const Footer: React.FC<FooterProps> = ({
  setCurrentTab,
  onShowToast,
}) => {
  return (
    <footer id="main-footer" className="relative overflow-hidden bg-[#071D36] text-white">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFC94A]/60 to-transparent" />
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#1263D6]/20 blur-[110px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#F78C2B]/10 blur-[110px]" />

      {/* Top footer with 4 Columns */}
      <Stagger
        className="public-container relative grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16"
        amount={0.1}
      >

        {/* Col 1: Brand & Social */}
        <motion.div variants={staggerItem} className="space-y-5 text-left lg:col-span-4">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: -6, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-white p-1.5 shadow-[0_10px_22px_-12px_rgba(18,99,214,0.8)] ring-1 ring-white/40"
            >
              <img
                src={BRAND_LOGOS.smkn1.src}
                alt={BRAND_LOGOS.smkn1.alt}
                className="h-full w-full object-contain"
                draggable={false}
                decoding="async"
              />
              <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-[#071D36] bg-[#FFC94A]" />
            </motion.div>
            <div className="leading-tight">
              <span className="block text-[13px] font-extrabold uppercase tracking-[-0.02em] text-white">
                SMK NEGERI 1 TANA TIDUNG
              </span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.16em] text-[#FFD977]">
                Pelayanan Prima, Unggul Mutu
              </span>
            </div>
          </div>

          <p className="max-w-sm text-xs leading-6 text-blue-100/65">
            Lembaga pendidikan vokasi terkemuka di Kalimantan Utara yang berkomitmen menghasilkan lulusan berkarakter mulia, adaptif, kompeten, dan berdaya saing global.
          </p>

          <div className="flex gap-2.5">
            {CMS_DATA.contact.socials.map((social) => {
              const SocialIcon = socialIconMap[social.id] || Globe;
              return (
                <motion.a
                  key={social.id}
                  href={social.link}
                  whileHover={{ y: -3, scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 360, damping: 18 }}
                  onClick={(e) => {
                    e.preventDefault();
                    onShowToast(`Menuju media sosial ${social.name} SMKN 1 Tana Tidung.`);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-blue-100/75 transition-colors hover:border-[#FFC94A]/40 hover:bg-white/10 hover:text-[#FFD977]"
                  title={social.name}
                  aria-label={social.name}
                >
                  <SocialIcon className="h-4 w-4" />
                </motion.a>
              );
            })}
          </div>
        </motion.div>

        {/* Col 2: Quick Links */}
        <motion.div variants={staggerItem} className="space-y-4 text-left lg:col-span-2">
          <h4 className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FFD977]">Jelajahi</h4>
          <ul className="space-y-2.5 text-xs text-blue-100/70">
            {quickLinks.map((link) => (
              <li key={link.tab}>
                <button
                  onClick={() => setCurrentTab(link.tab)}
                  className="group inline-flex items-center gap-1.5 text-left transition-colors hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5 -translate-x-1 text-[#F78C2B] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                  <span className="transition-transform group-hover:translate-x-0.5">{link.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Col 3: Information Links */}
        <motion.div variants={staggerItem} className="space-y-4 text-left lg:col-span-2">
          <h4 className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FFD977]">Informasi</h4>
          <ul className="space-y-2.5 text-xs text-blue-100/70">
            <li>
              <button
                onClick={() => setCurrentTab("spmb")}
                className="group inline-flex items-center gap-1.5 text-left transition-colors hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5 -translate-x-1 text-[#F78C2B] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                <span className="transition-transform group-hover:translate-x-0.5">Syarat Pendaftaran</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentTab("berita")}
                className="group inline-flex items-center gap-1.5 text-left transition-colors hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5 -translate-x-1 text-[#F78C2B] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                <span className="transition-transform group-hover:translate-x-0.5">Berita & Artikel</span>
              </button>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); onShowToast("Unduh dokumen kurikulum sekolah."); }}
                className="group inline-flex items-center gap-1.5 transition-colors hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5 -translate-x-1 text-[#F78C2B] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                <span className="transition-transform group-hover:translate-x-0.5">Kurikulum</span>
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); onShowToast("Unduh pedoman tata tertib sekolah."); }}
                className="group inline-flex items-center gap-1.5 transition-colors hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5 -translate-x-1 text-[#F78C2B] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                <span className="transition-transform group-hover:translate-x-0.5">Tata Tertib Taruna</span>
              </a>
            </li>
            <li className="pt-2">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} className="inline-block">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F78C2B] px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_10px_22px_-12px_rgba(247,140,43,0.9)] transition-colors hover:bg-[#E97C19]"
                  id="admin-login-btn"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Login Admin
                </Link>
              </motion.div>
            </li>
          </ul>
        </motion.div>

        {/* Col 4: Contact Info */}
        <motion.div variants={staggerItem} className="space-y-4 text-left lg:col-span-4">
          <h4 className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FFD977]">Kontak Lengkap</h4>
          <ul className="space-y-3 text-xs text-blue-100/70">
            <li className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F78C2B]/15 text-[#F78C2B]">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="leading-6">{CMS_DATA.contact.address}</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
                <Phone className="h-4 w-4" />
              </span>
              <span>{CMS_DATA.contact.phone}</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-400/15 text-sky-300">
                <Mail className="h-4 w-4" />
              </span>
              <a href={`mailto:${CMS_DATA.contact.email}`} className="break-all transition-colors hover:text-white">
                {CMS_DATA.contact.email}
              </a>
            </li>
          </ul>
        </motion.div>

      </Stagger>

      {/* Strip logo mitra & kementerian */}
      <div className="relative border-t border-white/[0.06]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="public-container flex flex-col gap-5 py-8 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="max-w-xs text-left">
            <div className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#FFD977]">
              Terhubung &amp; Didukung
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-blue-100/55">
              Ekosistem pendidikan vokasi Kabupaten Tana Tidung, Provinsi Kalimantan Utara, dan Kementerian Pendidikan Dasar dan Menengah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {partnerLogos.map((partner) => (
              <div
                key={partner.id}
                className="group flex h-[64px] w-[100px] items-center justify-center rounded-2xl border border-white/20 bg-white px-3 py-2.5 shadow-[0_12px_28px_-18px_rgba(0,0,0,0.75)] transition-transform duration-300 hover:-translate-y-0.5 sm:w-[112px]"
                title={partner.label}
              >
                <img
                  src={BRAND_LOGOS[partner.id].src}
                  alt={BRAND_LOGOS[partner.id].alt}
                  className="h-9 w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/[0.06] bg-[#051526]/60 py-5">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="public-container flex flex-col items-center justify-between gap-3 text-[10px] text-blue-100/45 md:flex-row"
        >
          <p>
            &copy; {new Date().getFullYear()} SMK Negeri 1 Tana Tidung. Semua hak dilindungi undang-undang.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-semibold">
            <span>Visi: Terwujudnya Peserta Didik Berkarakter</span>
            <span className="hidden text-white/15 sm:inline">•</span>
            <span>Motto: Pelayanan Prima, Unggul dalam Mutu</span>
            <span className="text-white/15">|</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 font-extrabold uppercase tracking-[0.1em] text-[#FFD977] transition-colors hover:text-white"
              id="footer-admin-link"
            >
              Admin Login <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </motion.div>
      </div>

    </footer>
  );
};

export default Footer;
