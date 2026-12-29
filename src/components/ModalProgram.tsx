import React, { useEffect } from "react";
import { X, Layers, GraduationCap, Info, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { ProgramDetail } from "../types";
import { CmsIcon } from "./CmsIcon";
import { EASE, staggerContainerFast, staggerItem } from "./motion/MotionPrimitives";

interface ModalProgramProps {
  program: ProgramDetail | null;
  onClose: () => void;
  onRegister: () => void;
}

export const ModalProgram: React.FC<ModalProgramProps> = ({ program, onClose, onRegister }) => {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!program) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#071D36]/75 p-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Program ${program.name}`}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.94, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.32, ease: EASE }}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] border border-slate-200/80 bg-white p-6 shadow-2xl sm:p-8"
      >
        {/* Close Button */}
        <motion.button
          whileHover={{ rotate: 90, scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-[#071D36]"
          aria-label="Tutup Detail"
        >
          <X className="h-4 w-4" />
        </motion.button>

        <motion.div
          variants={staggerContainerFast}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          {/* Header banner */}
          <motion.div variants={staggerItem} className="flex items-center gap-4 border-b border-slate-100 pb-5 pr-10 text-left">
            <motion.div
              initial={{ rotate: -12, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.12, type: "spring", stiffness: 300, damping: 16 }}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
              style={{ backgroundColor: program.color }}
            >
              <CmsIcon name={program.iconName} className="h-7 w-7" />
            </motion.div>
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-[0.16em]" style={{ color: program.color }}>
                {program.slug}
              </span>
              <h3 className="mt-1 text-xl font-extrabold leading-snug tracking-[-0.025em] text-[#071D36] sm:text-2xl">
                {program.name}
              </h3>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div variants={staggerItem} className="space-y-3 text-left">
            <p className="text-xs font-bold italic leading-relaxed text-slate-700">"{program.tagline}"</p>
            <p className="text-xs leading-6 text-slate-500">{program.desc}</p>
          </motion.div>

          {/* Curriculum grid */}
          <motion.div variants={staggerItem} className="grid grid-cols-1 gap-4 pt-1 text-left md:grid-cols-2">

            {/* Skills Card */}
            <motion.div
              whileHover={{ y: -3 }}
              className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-5"
            >
              <h4 className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                <Layers className="h-4 w-4 text-[#1263D6]" /> Keahlian Utama
              </h4>
              <ul className="space-y-2">
                {program.skills.map((skill, index) => (
                  <li key={index} className="flex items-center gap-2 text-xs text-slate-700">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: program.color }}></span>
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Career Card */}
            <motion.div
              whileHover={{ y: -3 }}
              className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-5"
            >
              <h4 className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                <GraduationCap className="h-4 w-4 text-emerald-600" /> Peluang Kerja
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {program.prospects.map((prospect, index) => (
                  <span key={index} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] font-bold text-slate-700 shadow-sm">
                    {prospect}
                  </span>
                ))}
              </div>
            </motion.div>

          </motion.div>

          {/* Extras */}
          <motion.div variants={staggerItem} className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-[#EAF3FF] p-4 text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1263D6] shadow-sm">
              <Info className="h-4 w-4" />
            </span>
            <div>
              <span className="block text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#071D36]">
                Spesialisasi Laboratorium
              </span>
              <p className="mt-0.5 text-[11px] leading-5 text-slate-600">
                Mendukung pembelajaran praktis dengan fasilitas: {program.features.join(", ")}.
              </p>
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div variants={staggerItem} className="flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <span className="text-[10px] font-medium text-slate-400">TP 2026/2027 • Tersisa 12 Slot</span>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRegister}
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-md transition-shadow hover:shadow-lg"
              style={{ backgroundColor: program.color }}
            >
              Daftar Sekarang
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </motion.div>
        </motion.div>

      </motion.div>
    </motion.div>
  );
};

export default ModalProgram;
