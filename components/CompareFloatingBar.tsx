'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, Scale, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Property } from '@/lib/types';
import { usePortalStore } from './PortalStoreProvider';

interface CompareFloatingBarProps {
  properties: Property[];
}

export default function CompareFloatingBar({ properties }: CompareFloatingBarProps) {
  const pathname = usePathname();
  const {
    compareIds,
    removeCompare,
    clearCompare,
    compareNotice,
    dismissCompareNotice,
  } = usePortalStore();

  if (pathname === '/compare' || (compareIds.length === 0 && !compareNotice)) {
    return null;
  }

  const queued = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p));

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 px-4 pointer-events-none">
      <div className="max-w-[920px] mx-auto flex flex-col gap-2 items-center">
        <AnimatePresence>
          {compareNotice && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto bg-[#0B2B2B] text-[#FFFDF8] border border-[#E8A34F]/40 rounded-xl px-4 py-2 text-xs font-medium shadow-lg flex items-center gap-3"
            >
              <span>{compareNotice}</span>
              <button
                type="button"
                onClick={dismissCompareNotice}
                aria-label="Dismiss compare notice"
                className="p-0.5 hover:text-[#E8A34F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {queued.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-auto w-full bg-[#0B2B2B]/96 dark:bg-[#123C3A]/96 backdrop-blur-xl border border-[#F3EBDD]/18 text-[#FFFDF8] rounded-2xl px-4 py-3 shadow-[0_18px_45px_rgba(11,43,43,0.35)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#C8643C]/25 border border-[#E8A34F]/40 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4 text-[#E8A34F]" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto max-w-[520px]">
                {queued.map((prop) => (
                  <div
                    key={prop.id}
                    className="flex items-center gap-2 bg-[#FFFDF8]/10 border border-[#FFFDF8]/12 rounded-xl pl-1.5 pr-2 py-1 shrink-0"
                  >
                    <div className="relative w-7 h-7 rounded-lg overflow-hidden shrink-0">
                      <Image
                        src={prop.image}
                        alt={prop.title}
                        fill
                        sizes="28px"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-xs font-medium max-w-[115px] truncate">
                      {prop.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCompare(prop.id)}
                      aria-label={`Remove ${prop.title} from comparison`}
                      className="text-[#F3EBDD]/65 hover:text-[#FFFDF8] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <span className="text-xs text-[#9DB4A0] font-medium tabular-nums hidden sm:inline">
                {queued.length}/4 selected
              </span>
              <button
                type="button"
                onClick={clearCompare}
                aria-label="Clear compare selection"
                className="h-9 px-2.5 rounded-xl text-xs text-[#F3EBDD]/75 hover:text-[#FFFDF8] hover:bg-[#FFFDF8]/10 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
              <Link
                href="/compare"
                className="h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity"
              >
                <span>Compare ({queued.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
