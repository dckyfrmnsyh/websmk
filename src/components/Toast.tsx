import React from "react";
import { Info } from "lucide-react";
import { motion } from "motion/react";
import { EASE } from "./motion/MotionPrimitives";

interface ToastProps {
  message: string;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, x: 16, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, x: 12, scale: 0.95 }}
      transition={{ duration: 0.32, ease: EASE }}
      className="fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-[#071D36] px-5 py-4 text-white shadow-2xl"
      role="status"
    >
      <motion.div
        initial={{ rotate: -20, scale: 0.6 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 320, damping: 16 }}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F78C2B]/15 text-[#FFD977]"
      >
        <Info className="h-4 w-4" />
      </motion.div>
      <p className="text-xs font-semibold leading-relaxed">{message}</p>
    </motion.div>
  );
};

export default Toast;
