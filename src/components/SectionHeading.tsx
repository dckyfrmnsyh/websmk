import React from "react";
import { Reveal } from "./motion/MotionPrimitives";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  inverse?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  inverse = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <Reveal className={`${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl text-left"} ${className}`}>
      <div
        className={`inline-flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.18em] ${
          inverse ? "text-[#FFD977]" : "text-[#1263D6]"
        }`}
      >
        <span className={`h-[2px] w-7 rounded-full ${inverse ? "bg-[#FFC94A]" : "bg-[#F78C2B]"}`} />
        {eyebrow}
        {align === "center" && <span className={`h-[2px] w-7 rounded-full ${inverse ? "bg-[#FFC94A]" : "bg-[#F78C2B]"}`} />}
      </div>
      <h2
        className={`mt-4 text-balance text-[30px] font-extrabold leading-[1.2] tracking-[-0.035em] sm:text-[38px] lg:text-[44px] ${
          inverse ? "text-white" : "text-[#071D36]"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-sm leading-7 sm:text-[15px] ${
            inverse ? "text-blue-100/75" : "text-slate-500"
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}

export default SectionHeading;
