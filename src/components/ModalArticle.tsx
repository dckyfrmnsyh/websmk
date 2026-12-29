import React, { useEffect } from "react";
import { X, CalendarDays, Eye, ThumbsUp } from "lucide-react";
import { motion } from "motion/react";
import { Article } from "../types";
import { EASE, staggerContainerFast, staggerItem } from "./motion/MotionPrimitives";

interface ModalArticleProps {
  article: Article | null;
  onClose: () => void;
}

export const ModalArticle: React.FC<ModalArticleProps> = ({ article, onClose }) => {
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

  if (!article) return null;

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
      aria-label={`Baca Berita ${article.title}`}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.94, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.32, ease: EASE }}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] border border-slate-200/80 bg-white p-6 text-left shadow-2xl sm:p-8"
      >
        {/* Close Button */}
        <motion.button
          whileHover={{ rotate: 90, scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-[#071D36]"
          aria-label="Tutup Berita"
        >
          <X className="h-4 w-4" />
        </motion.button>

        <motion.div
          variants={staggerContainerFast}
          initial="hidden"
          animate="show"
          className="space-y-5"
        >
          {/* Meta */}
          <motion.div variants={staggerItem} className="flex flex-wrap items-center gap-3 pr-10">
            <span className={`rounded-full px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm ${
              article.category === "Prestasi" ? "bg-emerald-500" :
              article.category === "Kegiatan" ? "bg-[#F78C2B]" : "bg-[#1263D6]"
            }`}>
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              <CalendarDays className="h-3.5 w-3.5" /> {article.date} • Humas SMKN 1
            </span>
          </motion.div>

          {/* Title */}
          <motion.h3 variants={staggerItem} className="pr-8 text-xl font-extrabold leading-snug tracking-[-0.03em] text-[#071D36] sm:text-2xl">
            {article.title}
          </motion.h3>

          {/* Image */}
          <motion.div
            variants={staggerItem}
            className="aspect-[16/9] w-full overflow-hidden rounded-2xl bg-slate-900"
          >
            <motion.img
              src={article.image_url}
              alt={article.title}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.8, ease: EASE }}
            />
          </motion.div>

          {/* Content */}
          <motion.div
            variants={staggerItem}
            className="space-y-3 border-t border-slate-100 pt-4 text-xs leading-7 text-slate-600 sm:text-[13px]"
          >
            <p className="font-semibold text-slate-800">
              {article.summary}
            </p>
            <p>
              {article.content}
            </p>
            <p>
              SMK Negeri 1 Tana Tidung terus membuktikan posisinya sebagai lembaga vokasi unggulan daerah Kalimantan Utara. Dengan mengedepankan kualitas pembelajaran, integrasi sarana prasarana modern, dan komitmen pelayanan prima, kami percaya taruna-taruni kami siap menjadi pemimpin industri kreatif digital masa depan.
            </p>
          </motion.div>

          {/* Footer */}
          <motion.div variants={staggerItem} className="flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4 text-[11px] font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" /> Dilihat: {article.views} kali
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ThumbsUp className="h-3.5 w-3.5" /> Disukai: {article.likes} orang
              </span>
            </div>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="rounded-xl bg-[#071D36] px-5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#1263D6]"
            >
              Tutup Berita
            </motion.button>
          </motion.div>
        </motion.div>

      </motion.div>
    </motion.div>
  );
};

export default ModalArticle;
