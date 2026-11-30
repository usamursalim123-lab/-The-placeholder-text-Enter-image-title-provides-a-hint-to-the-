'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowUpRight, Check } from 'lucide-react';
import type { NewLaunch } from '@/lib/types';
import { formatCompactPrice } from '@/lib/mortgage';

interface NewLaunchesSectionProps {
  launches: NewLaunch[];
  requestedBrochures: Set<string>;
  onRequestBrochure: (launch: NewLaunch) => void;
}

export default function NewLaunchesSection({
  launches,
  requestedBrochures,
  onRequestBrochure,
}: NewLaunchesSectionProps) {
  return (
    <section
      id="launches"
      className="py-20 sm:py-24 bg-gradient-teal-forest text-[#FFFDF8] scroll-mt-20"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[13px] font-medium tracking-[0.12em] text-[#E8A34F] mb-2.5">
              Pre-Release Developments
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-medium text-[#FFFDF8] text-balance">
              New Architectural Launches
            </h2>
          </div>
          <p className="text-[15px] text-[#F3EBDD]/78 max-w-md">
            Early allocation access to landmark residential developments with preferred developer pricing and floor-plan priority.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {launches.map((launch) => {
            const requested = requestedBrochures.has(launch.id);
            return (
              <article
                key={launch.id}
                className="group rounded-2xl overflow-hidden bg-[#123C3A]/90 border border-[#F3EBDD]/14 flex flex-col transition-transform duration-200 hover:-translate-y-1 shadow-[0_22px_50px_-18px_rgba(0,0,0,0.45)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B2B2B]">
                  <Image
                    src={launch.image}
                    alt={`${launch.name} in ${launch.city}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-medium text-[#E8A34F]">
                        {launch.neighborhood}, {launch.city} · Est. {launch.completion}
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#FFFDF8] mt-0.5">
                        {launch.name}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] text-[#9DB4A0]">
                      Architect: {launch.architect} · {launch.residencesAvailable} of{' '}
                      {launch.residencesTotal} residences remaining
                    </p>
                    <p className="mt-3 text-[14px] text-[#F3EBDD]/82 leading-relaxed">
                      {launch.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#F3EBDD]/14 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] text-[#9DB4A0]">Starting From</p>
                      <p className="font-display text-xl font-semibold text-[#FFFDF8] tabular-nums">
                        {formatCompactPrice(launch.startingPrice)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRequestBrochure(launch)}
                      className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                        requested
                          ? 'bg-[#9DB4A0]/20 text-[#FFFDF8] border border-[#9DB4A0]/40'
                          : 'bg-gradient-copper-amber text-[#FFFDF8] shadow-sm'
                      }`}
                    >
                      {requested ? (
                        <>
                          <Check className="w-4 h-4 text-[#E8A34F]" />
                          <span>Dossier Requested</span>
                        </>
                      ) : (
                        <>
                          <span>Request Dossier</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
