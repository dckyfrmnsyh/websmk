import React from 'react';
import { ArrowUpRight, ChevronRight, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { PageSection, ProgramDetail } from '../../types';
import { CmsIcon } from '../CmsIcon';
import { SectionHeading } from '../SectionHeading';
import { Stagger, staggerItem } from '../motion/MotionPrimitives';

interface ProgramsSectionProps {
  section: PageSection;
  programs: ProgramDetail[];
  onSelectProgram: (prog: ProgramDetail) => void;
}

export function ProgramsSection({ section, programs, onSelectProgram }: ProgramsSectionProps) {
  return (
    <section id="programs-section" className="relative overflow-hidden bg-[#F7F9FC] py-20 sm:py-24">
      <div className="public-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Pilihan Masa Depan"
            title="Temukan program keahlian yang sesuai potensimu"
            description="Kurikulum berbasis praktik dan kebutuhan industri, dengan ruang bagi setiap siswa untuk bertumbuh dan berkarya."
          />
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[10px] font-bold text-slate-500 md:flex">
            <GraduationCap className="h-4 w-4 text-[#1263D6]" />
            {programs.length} Program Keahlian
          </div>
        </div>

        <Stagger className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4" amount={0.1}>
          {programs.map((prog, index) => (
            <motion.article
              key={prog.id}
              variants={staggerItem}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_16px_50px_-32px_rgba(7,29,54,0.5)] transition-shadow duration-300 hover:shadow-[0_24px_60px_-30px_rgba(7,29,54,0.45)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={prog.imgUrl}
                  alt={prog.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071D36]/65 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-white/90 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#071D36] backdrop-blur-md">
                  Program {String(index + 1).padStart(2, '0')}
                </span>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <span className="max-w-[75%] text-[10px] font-semibold leading-relaxed text-white/85">{prog.slug}</span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-lg transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" style={{ color: prog.color }}>
                    <CmsIcon name={prog.iconName} className="h-5 w-5" />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-[17px] font-extrabold leading-[1.45] tracking-[-0.025em] text-[#071D36] transition-colors group-hover:text-[#1263D6]">
                  {prog.name}
                </h3>
                <p className="mt-3 line-clamp-3 text-xs leading-6 text-slate-500">
                  {prog.tagline}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[9px] font-semibold text-slate-500">Praktik Industri</span>
                  <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[9px] font-semibold text-slate-500">Sertifikasi</span>
                </div>

                <div className="mt-auto pt-6">
                  <button
                    onClick={() => onSelectProgram(prog)}
                    className="group/button flex w-full items-center justify-between border-t border-slate-100 pt-5 text-xs font-bold text-[#1263D6]"
                  >
                    <span>Lihat detail program</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF3FF] transition-transform group-hover/button:translate-x-1">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
export default ProgramsSection;
