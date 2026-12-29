import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { motion } from "motion/react";
import { EASE, staggerContainer, staggerItem } from "./motion/MotionPrimitives";
import { BRAND_LOGOS, type BrandLogoId } from "./BrandLogos.tsx";

const introLogos: BrandLogoId[] = ["smkn1", "tanatidung", "kaltara", "bermutu", "ramah"];

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
  current: string;
}

export function PageIntro({ eyebrow, title, description, current }: PageIntroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#071D36] text-white">
      <div className="public-grid-pattern absolute inset-0 opacity-60" />
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#1263D6]/35 blur-[100px]" />
      <div className="absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-[#F78C2B]/10 blur-[100px]" />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="public-container relative py-14 sm:py-16 lg:py-20"
      >
        <motion.div variants={staggerItem} className="mb-7 flex items-center gap-2 text-[11px] font-semibold text-blue-100/65">
          <Home className="h-3.5 w-3.5" />
          <span>Beranda</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-[#FFD977]">{current}</span>
        </motion.div>

        <motion.div variants={staggerItem} className="flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FFD977]">
          <span className="h-[2px] w-8 rounded-full bg-[#F78C2B]" />
          {eyebrow}
        </motion.div>
        <motion.h1
          variants={staggerItem}
          className="mt-4 max-w-3xl text-balance text-4xl font-extrabold leading-[1.13] tracking-[-0.045em] sm:text-5xl lg:text-[56px]"
        >
          {title}
        </motion.h1>
        <motion.p variants={staggerItem} className="mt-5 max-w-2xl text-sm leading-7 text-blue-100/75 sm:text-base">
          {description}
        </motion.p>

        <motion.div variants={staggerItem} className="mt-9 flex flex-wrap items-center gap-3">
          <span className="mr-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-blue-100/45">
            Ekosistem Resmi
          </span>
          {introLogos.map((id) => (
            <span
              key={id}
              title={BRAND_LOGOS[id].name}
              className="flex h-12 w-[74px] items-center justify-center rounded-xl border border-white/15 bg-white px-2 shadow-[0_10px_25px_-15px_rgba(0,0,0,0.7)] sm:w-[84px]"
            >
              <img
                src={BRAND_LOGOS[id].src}
                alt={BRAND_LOGOS[id].alt}
                className="h-7 w-full object-contain"
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </span>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

export default PageIntro;
