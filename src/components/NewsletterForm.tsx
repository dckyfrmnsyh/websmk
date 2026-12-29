import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CMS_DATA } from "../data/cms";
import { useNewsletter } from '../hooks/useNewsletter';
import { EASE } from './motion/MotionPrimitives';

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const { subscribe, loading, error, success } = useNewsletter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      subscribe(email);
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {success ? (
        <motion.div
          key="newsletter-success"
          initial={{ opacity: 0, scale: 0.94, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -6 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="flex items-start gap-3 rounded-2xl border border-emerald-300/25 bg-emerald-400/10 p-4"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <p className="text-xs font-medium leading-6 text-blue-50">
            Terima kasih! Alamat email <strong className="font-extrabold text-[#FFD977]">{email}</strong> telah terdaftar.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="newsletter-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="flex flex-col gap-2"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={CMS_DATA.news.newsletterPlaceholder}
              aria-label="Alamat email"
              className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 text-xs font-medium text-white outline-none transition placeholder:text-blue-100/55 focus:border-[#FFC94A] focus:bg-white/15 focus:ring-2 focus:ring-[#FFC94A]/30"
            />
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ y: loading ? 0 : -2 }}
              whileTap={{ scale: loading ? 1 : 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F78C2B] px-5 py-3.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_14px_30px_-14px_rgba(247,140,43,0.8)] transition-colors hover:bg-[#E97C19] disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : CMS_DATA.news.newsletterCta}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </motion.button>
          </div>
          <AnimatePresence>
            {error && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-0.5 text-[10px] font-medium text-red-300"
              >
                {error}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
