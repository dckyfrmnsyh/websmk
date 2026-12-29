import React from "react";
import { motion, useScroll, useSpring } from "motion/react";
import type { HTMLMotionProps, Variants } from "motion/react";

/** Kurva easing utama (easeOutQuint-like) untuk seluruh animasi halaman publik. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: EASE } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: EASE } },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -44 },
  show: { opacity: 1, x: 0, transition: { duration: 0.65, ease: EASE } },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 44 },
  show: { opacity: 1, x: 0, transition: { duration: 0.65, ease: EASE } },
};

export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.06 } },
};

export const staggerContainerFast: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export const staggerItemScale: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 16 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

export const hoverLift = { y: -8, transition: { type: "spring", stiffness: 280, damping: 22 } } as const;

type RevealProps = Omit<
  HTMLMotionProps<"div">,
  "initial" | "whileInView" | "viewport" | "transition" | "variants"
> & {
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
  amount?: number;
  once?: boolean;
};

/**
 * Wrapper yang memunculkan konten (fade + slide/scale) saat masuk viewport.
 * Menghormati prefers-reduced-motion lewat <MotionConfig reducedMotion="user"> di App.
 */
export function Reveal({
  delay = 0,
  y = 28,
  x = 0,
  scale = 1,
  duration = 0.6,
  amount = 0.2,
  once = true,
  children,
  ...rest
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={{ duration, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

type StaggerProps = Omit<HTMLMotionProps<"div">, "initial" | "whileInView" | "viewport" | "variants"> & {
  amount?: number;
  once?: boolean;
  fast?: boolean;
};

/** Container untuk animasi berurutan (stagger) anak-anak dengan variants `staggerItem`. */
export function Stagger({
  children,
  amount = 0.15,
  once = true,
  fast = false,
  ...rest
}: StaggerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      variants={fast ? staggerContainerFast : staggerContainer}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Progress bar gradien di paling atas halaman yang mengikuti posisi scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-[#1263D6] via-[#F78C2B] to-[#FFC94A] pointer-events-none"
      style={{ scaleX }}
    />
  );
}

export { motion };
