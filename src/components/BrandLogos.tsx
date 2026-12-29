import React from "react";

export type BrandLogoId =
  | "smkn1"
  | "tanatidung"
  | "kaltara"
  | "smkbisa"
  | "bermutu"
  | "ramah";

export interface BrandLogo {
  src: string;
  alt: string;
  name: string;
}

/**
 * Logo resmi sekolah, pemerintah daerah, dan kementerian.
 * File fisik disimpan di `public/logos/` agar dapat diakses langsung oleh browser.
 */
export const BRAND_LOGOS: Record<BrandLogoId, BrandLogo> = {
  smkn1: {
    src: "/logos/logo-smkn1.png",
    alt: "Logo SMK Negeri 1 Tana Tidung",
    name: "SMK Negeri 1 Tana Tidung",
  },
  tanatidung: {
    src: "/logos/lambang-kabupaten-tana-tidung.jpg",
    alt: "Lambang Kabupaten Tana Tidung",
    name: "Pemerintah Kabupaten Tana Tidung",
  },
  kaltara: {
    src: "/logos/lambang-kalimantan-utara.png",
    alt: "Lambang Provinsi Kalimantan Utara",
    name: "Pemerintah Provinsi Kalimantan Utara",
  },
  smkbisa: {
    src: "/logos/logo-smk-bisa.png",
    alt: "Logo SMK Bisa Hebat",
    name: "SMK Bisa Hebat",
  },
  bermutu: {
    src: "/logos/logo-pendidikan-bermutu.png",
    alt: "Logo Pendidikan Bermutu Untuk Semua",
    name: "Pendidikan Bermutu Untuk Semua",
  },
  ramah: {
    src: "/logos/logo-kemendikdasmen-ramah.png",
    alt: "Logo Kemendikdasmen RAMAH",
    name: "Kemendikdasmen RAMAH",
  },
};

/** Cocokkan badge hero dari CMS dengan logo yang sesuai. */
export function getBrandLogoForBadge(
  text?: string,
  iconName?: string
): BrandLogo | null {
  const label = (text || "").toLowerCase();

  if (/pemkab|kabupaten|tana tidung/.test(label)) return BRAND_LOGOS.tanatidung;
  if (/kaltara|kalimantan utara|provinsi/.test(label)) return BRAND_LOGOS.kaltara;
  if (/smk[\s-]?bisa|hebat|vokasi/.test(label)) return BRAND_LOGOS.smkbisa;
  if (/bermutu|pendidikan untuk/.test(label)) return BRAND_LOGOS.bermutu;
  if (/ramah|kemendik/.test(label)) return BRAND_LOGOS.ramah;

  if (!text && iconName) {
    if (iconName === "School") return BRAND_LOGOS.tanatidung;
    if (iconName === "Map") return BRAND_LOGOS.kaltara;
    if (iconName === "Sparkles") return BRAND_LOGOS.smkbisa;
  }

  return null;
}

interface LogoTileProps {
  id: BrandLogoId;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  title?: string;
}

/** Logo dalam kartu putih agar tetap terbaca di latar terang maupun gelap. */
export function LogoTile({
  id,
  className = "h-12 w-12 p-2",
  imgClassName = "h-full w-full",
  eager = false,
  title,
}: LogoTileProps) {
  const logo = BRAND_LOGOS[id];
  return (
    <span
      title={title || logo.name}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white shadow-sm ${className}`}
    >
      <img
        src={logo.src}
        alt={logo.alt}
        className={`object-contain ${imgClassName}`}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </span>
  );
}

export default BRAND_LOGOS;
