import React, { useEffect } from "react";
import { X, Play } from "lucide-react";
import { motion } from "motion/react";
import { EASE } from "./motion/MotionPrimitives";

interface ModalVideoProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl?: string;
}

const getEmbedUrl = (url?: string): string | null => {
  if (!url) return null;

  // Check if it's already an embed URL
  if (url.includes("youtube.com/embed/")) {
    const baseUrl = url.split("?")[0];
    return `${baseUrl}?autoplay=1&rel=0&showinfo=0&controls=1`;
  }

  // Check watch URL
  if (url.includes("youtube.com/watch")) {
    try {
      const urlObj = new URL(url);
      const videoId = urlObj.searchParams.get("v");
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&showinfo=0&controls=1`;
      }
    } catch (e) {
      // ignore
    }
  }

  // Check shortened URL
  if (url.includes("youtu.be/")) {
    const parts = url.split("youtu.be/");
    if (parts[1]) {
      const videoId = parts[1].split(/[?#]/)[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&showinfo=0&controls=1`;
    }
  }

  // Check if it's just an 11-char YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
    return `https://www.youtube.com/embed/${url}?autoplay=1&rel=0&showinfo=0&controls=1`;
  }

  return url;
};

export const ModalVideo: React.FC<ModalVideoProps> = ({ isOpen, onClose, videoUrl }) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const embedUrl = getEmbedUrl(videoUrl);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071D36]/85 p-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Video Profil Sekolah"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.32, ease: EASE }}
        className="relative w-full max-w-4xl rounded-[28px] border border-white/10 bg-[#0B1B30] p-3 shadow-2xl sm:p-4"
      >

        {/* Close Button */}
        <motion.button
          whileHover={{ rotate: 90, scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          className="absolute -top-12 right-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/80 backdrop-blur transition-colors hover:bg-white/20 hover:text-white"
          aria-label="Tutup Video"
        >
          <X className="h-4 w-4" />
        </motion.button>

        {/* Video container with fallback content */}
        <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[20px] border border-white/10 bg-slate-950">

          {embedUrl ? (
            <iframe
              src={embedUrl}
              title="Cinematic Tour SMKN 1 Tana Tidung"
              className="absolute inset-0 h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          ) : (
            <>
              {/* Simulated Cinematic School Backdrop */}
              <motion.div
                className="absolute inset-0 opacity-40"
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.4, ease: EASE }}
              >
                <img
                  src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1024&auto=format&fit=crop"
                  alt="Sekolah"
                  className="h-full w-full object-cover"
                />
              </motion.div>

              {/* Central Player Content */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.4, ease: EASE }}
                className="relative z-10 max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#071D36]/85 p-6 text-center backdrop-blur-sm"
              >
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                    boxShadow: [
                      "0 0 0 0 rgba(247,140,43,0.45)",
                      "0 0 0 14px rgba(247,140,43,0)",
                      "0 0 0 0 rgba(247,140,43,0)",
                    ],
                  }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F78C2B] text-white shadow-md"
                >
                  <Play className="h-5 w-5 fill-white" />
                </motion.div>
                <h4 className="text-base font-extrabold text-white">Cinematic Tour SMKN 1 Tana Tidung</h4>
                <p className="text-xs font-light leading-6 text-blue-100/65">
                  "Menyusuri fasilitas laboratorium praktik berkelas dunia, lahan hijau agribisnis, studio seni multimedia, serta kegembiraan taruna-taruni."
                </p>
                <div className="pt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#FFD977]">
                  Audio & Video Aktif • Durasi: 3 Menit
                </div>
              </motion.div>
            </>
          )}
        </div>

      </motion.div>
    </motion.div>
  );
};

export default ModalVideo;
