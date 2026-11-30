'use client';

import React from 'react';
import type { ProcessStep, WhyChooseItem } from '@/lib/types';
import { usePortalStore } from './PortalStoreProvider';

interface WhyChooseAndProcessProps {
  whyChooseUs: WhyChooseItem[];
  howItWorks: ProcessStep[];
}

export default function WhyChooseAndProcess({
  whyChooseUs,
  howItWorks,
}: WhyChooseAndProcessProps) {
  const { branding } = usePortalStore();

  return (
    <section className="py-20 sm:py-24">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-24">
        {/* Why Choose Us: Asymmetric Editorial Bento Grid */}
        <div>
          <div className="max-w-2xl mb-12">
            <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
              The {branding.agencyName} Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-medium text-[#0B2B2B] dark:text-[#FFFDF8] text-balance">
              Why discerning buyers and architects choose {branding.agencyName}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {whyChooseUs.map((item, idx) => {
              const isDarkAccentCard = idx === 0;
              const colSpan =
                item.span === 'wide' ? 'lg:col-span-7' : 'lg:col-span-5';
              return (
                <div
                  key={item.id}
                  className={`${colSpan} rounded-2xl p-7 sm:p-9 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                    isDarkAccentCard
                      ? 'bg-gradient-teal-forest text-[#FFFDF8] border border-[#F3EBDD]/12 shadow-[0_20px_50px_-18px_rgba(11,43,43,0.45)]'
                      : 'card-surface'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-current/12">
                      <span
                        className={`font-display text-2xl font-medium tabular-nums ${
                          isDarkAccentCard
                            ? 'text-[#E8A34F]'
                            : 'text-[#C8643C] dark:text-[#E8A34F]'
                        }`}
                      >
                        {item.number}.
                      </span>
                      <span
                        className={`text-[13px] font-medium tabular-nums ${
                          isDarkAccentCard
                            ? 'text-[#9DB4A0]'
                            : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                        }`}
                      >
                        {item.metric}
                      </span>
                    </div>

                    <h3
                      className={`mt-6 font-display text-2xl sm:text-[26px] font-medium leading-snug ${
                        isDarkAccentCard
                          ? 'text-[#FFFDF8]'
                          : 'text-[#0B2B2B] dark:text-[#FFFDF8]'
                      }`}
                    >
                      {item.title}
                    </h3>

                    <p
                      className={`mt-3 text-[15px] leading-relaxed ${
                        isDarkAccentCard
                          ? 'text-[#F3EBDD]/82'
                          : 'text-[#6B6B6B] dark:text-[#A9BBB4]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* How It Works: 3 Architectural Steps */}
        <div className="pt-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
                How It Works
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] text-balance">
                Three calm steps from private brief to handover
              </h2>
            </div>
            <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-sm">
              Every stage is anchored by a single dedicated senior advisor and verifiable documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((step) => (
              <div
                key={step.number}
                className="pt-6 border-t border-[#0B2B2B]/18 dark:border-[#F3EBDD]/18 flex flex-col justify-between"
              >
                <div>
                  <span className="font-display text-4xl font-medium text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] font-medium text-[#1B1B1B] dark:text-[#F3EBDD] leading-relaxed">
                    {step.summary}
                  </p>
                  <p className="mt-2.5 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
