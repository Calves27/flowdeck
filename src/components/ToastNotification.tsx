import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { EASE_EDITORIAL } from './MotionPrimitives';

export interface ToastPayload {
  id: number;
  message: string;
}

interface ToastNotificationProps {
  toast: ToastPayload | null;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ toast }) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] justify-end sm:right-6 sm:bottom-6"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-[#111315] py-2.5 pr-4 pl-3 text-xs font-semibold text-white shadow-[0_18px_42px_-12px_rgba(17,19,21,0.55)] sm:text-[13px]"
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4FF33] text-[#111315]"
              aria-hidden="true"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.6]" />
            </span>
            <span className="leading-snug">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
