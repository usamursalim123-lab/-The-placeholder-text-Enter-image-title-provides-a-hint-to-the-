'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { AgentProfile, PartnerLogo, Testimonial } from '@/lib/types';

interface AgentsAndProofProps {
  agents: AgentProfile[];
  testimonials: Testimonial[];
  partners: PartnerLogo[];
  onConsultAgent: (agent: AgentProfile) => void;
}

export default function AgentsAndProof({
  agents,
  testimonials,
  partners,
  onConsultAgent,
}: AgentsAndProofProps) {
  const spotlightAgent = agents.find((a) => a.featured) ?? agents[0];
  const otherAgents = agents.filter((a) => a.id !== spotlightAgent.id);

  return (
    <section className="py-20 sm:py-24 bg-[#EAE0CE]/55 dark:bg-[#0F3332]/75 border-y border-[#0B2B2B]/8 dark:border-[#F3EBDD]/10">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-24">
        {/* Agent Spotlight */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
                Private Advisory Desk
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                Agent Spotlight
              </h2>
            </div>
            <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md">
              Work directly with managing partners trained in architectural valuation, coastal engineering, and discreet negotiation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Flagship Managing Partner Card */}
            <div className="lg:col-span-7 card-surface rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 relative min-h-[280px] sm:min-h-full bg-[#123C3A]">
                {spotlightAgent.image && (
                  <Image
                    src={spotlightAgent.image}
                    alt={`${spotlightAgent.name}, ${spotlightAgent.title}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 320px"
                    referrerPolicy="no-referrer"
                    className="object-cover object-top"
                  />
                )}
              </div>

              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-[12px] font-medium text-[#C8643C] dark:text-[#E8A34F]">
                    {spotlightAgent.city} · {spotlightAgent.experienceYears} Years Advisory
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl sm:text-[28px] font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {spotlightAgent.name}
                  </h3>
                  <p className="text-[13px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                    {spotlightAgent.title}
                  </p>

                  <p className="mt-4 text-[14px] text-[#1B1B1B]/82 dark:text-[#F3EBDD]/82 leading-relaxed">
                    {spotlightAgent.bio}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                        Career Closed Volume
                      </p>
                      <p className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                        {spotlightAgent.volumeSold}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                        Languages
                      </p>
                      <p className="text-[14px] font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-0.5">
                        {spotlightAgent.languages.join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onConsultAgent(spotlightAgent)}
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[13px] font-semibold shadow-sm transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Schedule Private Consultation</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Regional Directors Stack */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {otherAgents.map((agent) => (
                <div
                  key={agent.id}
                  className="card-surface rounded-2xl p-6 flex-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-gradient-teal-forest text-[#FFFDF8] font-display text-lg font-medium flex items-center justify-center shrink-0">
                          {agent.initials}
                        </div>
                        <div>
                          <h3 className="font-display text-xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                            {agent.name}
                          </h3>
                          <p className="text-[12px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                            {agent.city} · {agent.volumeSold} Closed
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3.5 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                      {agent.bio}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4] truncate">
                      {agent.specialization}
                    </span>
                    <button
                      type="button"
                      onClick={() => onConsultAgent(agent)}
                      className="text-[13px] font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Connect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Client Testimonials */}
        <div>
          <div className="max-w-xl mb-10">
            <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
              Client Voices
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
              Verified Acquisitions & Outcomes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item) => (
              <blockquote
                key={item.id}
                className="card-surface rounded-2xl p-7 flex flex-col justify-between"
              >
                <p className="font-display text-[19px] leading-relaxed text-[#0B2B2B] dark:text-[#FFFDF8]">
                  “{item.quote}”
                </p>

                <footer className="mt-6 pt-5 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <p className="text-[14px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {item.author}
                  </p>
                  <p className="text-[13px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                    {item.role} · {item.city}
                  </p>
                  <p className="mt-2 text-[12px] font-medium text-[#C8643C] dark:text-[#E8A34F]">
                    {item.acquisition}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Architectural & Banking Partner Logos Strip */}
        <div className="pt-4 border-t border-[#0B2B2B]/12 dark:border-[#F3EBDD]/12">
          <p className="text-[12px] font-medium tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0] text-center mb-7">
            Trusted by Leading Architectural Practices, Title Houses & Private Banks
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="text-center py-3 px-2 rounded-xl transition-opacity opacity-80 hover:opacity-100"
              >
                <p className="font-display text-[17px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tracking-tight">
                  {partner.name}
                </p>
                <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5">
                  {partner.specialty}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
