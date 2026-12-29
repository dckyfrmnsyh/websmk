import React from 'react';
import { ArrowUpRight, CalendarDays, ThumbsUp } from "lucide-react";
import { motion } from "motion/react";
import { Article } from "../types";
import { useArticleLikes } from "../hooks/useArticleLikes";

interface NewsArticleProps {
  art: Article;
  onClick: () => void;
}

export function NewsArticle({ art, onClick }: NewsArticleProps) {
  const { likes, isLiked, toggleLike } = useArticleLikes(art.id, art.likes);

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike();
  };

  return (
    <article
      onClick={onClick}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_16px_50px_-32px_rgba(7,29,54,0.5)] transition-shadow duration-300 hover:shadow-[0_24px_60px_-30px_rgba(7,29,54,0.45)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={art.image_url}
          alt={art.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071D36]/45 via-transparent to-transparent" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm ${
          art.category === "Prestasi" ? "bg-emerald-500" :
          art.category === "Kegiatan" ? "bg-[#F78C2B]" : "bg-[#1263D6]"
        }`}>
          {art.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 pb-5">
        <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
          <CalendarDays className="h-3.5 w-3.5" />
          {art.date}
        </div>
        <h3 className="mt-3 line-clamp-2 text-[16px] font-extrabold leading-[1.55] tracking-[-0.02em] text-[#071D36] transition-colors group-hover:text-[#1263D6]">
          {art.title}
        </h3>
        <p className="mb-6 mt-3 line-clamp-3 text-xs leading-6 text-slate-500">
          {art.summary}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1263D6]">
            Baca selengkapnya
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLikeClick}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] transition-colors ${
              isLiked ? "bg-[#FFF4E7] font-bold text-[#E97C19]" : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
            }`}
            aria-label={isLiked ? "Batalkan suka" : "Sukai artikel"}
          >
            <motion.span animate={isLiked ? { rotate: [0, -18, 12, 0], scale: [1, 1.2, 1] } : { rotate: 0, scale: 1 }} transition={{ duration: 0.35 }}>
              <ThumbsUp className={`h-3.5 w-3.5 ${isLiked ? "fill-[#F78C2B]" : ""}`} />
            </motion.span>
            <motion.span key={likes} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{likes}</motion.span>
          </motion.button>
        </div>
      </div>
    </article>
  );
}
