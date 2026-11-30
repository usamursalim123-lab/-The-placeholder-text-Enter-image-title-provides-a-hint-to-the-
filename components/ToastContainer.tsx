'use client';

import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortalStore } from './PortalStoreProvider';

export default function ToastContainer() {
  const { toasts, dismissToast } = usePortalStore();

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed top-20 right-5 z-[110] flex flex-col gap-2.5 w-[340px] max-w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'success'
              ? CheckCircle2
              : toast.variant === 'error'
                ? AlertCircle
                : toast.variant === 'warning'
                  ? AlertTriangle
                  : Info;

          const accent =
            toast.variant === 'success'
              ? 'text-[#0B2B2B] dark:text-[#9DB4A0]'
              : toast.variant === 'error'
                ? 'text-[#C8643C]'
                : toast.variant === 'warning'
                  ? 'text-[#E8A34F]'
                  : 'text-[#C8643C] dark:text-[#E8A34F]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 shadow-xl p-4 flex items-start gap-3"
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${accent}`} />
              <div className="flex-1 min-w-0 text-xs">
                <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[#6B6B6B] dark:text-[#A9BBB4] mt-0.5 leading-snug">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#6B6B6B] hover:text-[#0B2B2B] dark:text-[#9DB4A0] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
