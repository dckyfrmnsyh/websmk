import React from 'react';
import { motion } from 'motion/react';
import { Mail, Newspaper } from 'lucide-react';
import { PageSection, Article } from '../../types';
import { NewsArticle } from '../NewsArticle';
import { NewsletterForm } from '../NewsletterForm';
import { SectionHeading } from '../SectionHeading';
import { EASE, Reveal, Stagger, staggerItem } from '../motion/MotionPrimitives';

interface NewsSectionProps {
  section: PageSection;
  articles: Article[];
  newsData: any;
  onSelectArticle: (art: Article) => void;
}

export function NewsSection({ section, articles, newsData, onSelectArticle }: NewsSectionProps) {
  return (
    <section id="news-section" className="relative overflow-hidden bg-[#F7F9FC] py-20 sm:py-24">
      <div className="public-container">

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow={newsData.badgeText || "Update Terkini"}
            title={newsData.title}
            description={newsData.description}
          />
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[10px] font-bold text-slate-500 md:flex">
            <Newspaper className="h-4 w-4 text-[#1263D6]" />
            {articles.length} Artikel Terbaru
          </div>
        </div>

        <Stagger className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7" amount={0.1}>
          {articles.map((art) => (
            <motion.div
              key={art.id}
              variants={staggerItem}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="h-full"
            >
              <NewsArticle
                art={art}
                onClick={() => onSelectArticle(art)}
              />
            </motion.div>
          ))}
        </Stagger>

        {/* Newsletter banner */}
        <Reveal y={32} className="mt-16">
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#071D36] via-[#0B2E5C] to-[#1263D6] p-7 text-white shadow-[0_35px_80px_-40px_rgba(7,29,54,0.7)] sm:p-10 lg:p-12">
            <div className="public-grid-pattern absolute inset-0 opacity-25" />
            <motion.div
              className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl"
              animate={{ x: [0, -24, 0], y: [0, 18, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-[#FFC94A]/10 blur-3xl"
              animate={{ x: [0, 22, 0], y: [0, -16, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFD977]">
                  <Mail className="h-3.5 w-3.5" /> Newsletter Sekolah
                </span>
                <h3 className="mt-4 text-balance text-2xl font-extrabold tracking-[-0.03em] sm:text-[30px]">
                  {newsData.newsletterTitle}
                </h3>
                <p className="mt-3 max-w-xl text-xs leading-6 text-blue-100/75 sm:text-sm">
                  {newsData.newsletterDescription}
                </p>
              </div>
              <div className="lg:col-span-5">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
}
export default NewsSection;
