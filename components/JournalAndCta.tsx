'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import type { JournalArticle } from '@/lib/types';
import { validateEmail } from '@/lib/propertyFilter';
import { usePortalStore } from './PortalStoreProvider';

interface JournalAndCtaProps {
  articles: JournalArticle[];
  onSelectArticle: (article: JournalArticle) => void;
  onExploreClick: () => void;
  onListPropertyClick: () => void;
}

export default function JournalAndCta({
  articles,
  onSelectArticle,
  onExploreClick,
  onListPropertyClick,
}: JournalAndCtaProps) {
  const { branding } = usePortalStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(newsletterEmail)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    if (!newsletterConsent) {
      setNewsletterError('Please accept the marketing consent checkbox to subscribe.');
      return;
    }
    setNewsletterError('');
    setSubscribedEmail(newsletterEmail.trim());
    setNewsletterEmail('');
  };

  return (
    <section id="journal" className="py-20 sm:py-24 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-24">
        {/* Editorial Journal Preview */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
                Editorial Dispatch
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                The {branding.agencyName} Journal
              </h2>
            </div>
            <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md">
              Quarterly valuation reports, architectural monographs, and cross-border acquisition guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles.map((article) => (
              <article
                key={article.id}
                className="group card-surface rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#123C3A]">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0]">
                      {article.category}
                      <span aria-hidden="true"> · </span>
                      {article.date}
                      <span aria-hidden="true"> · </span>
                      {article.readTime}
                    </p>
                    <h3 className="mt-2.5 font-display text-xl leading-snug font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                      {article.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                      By {article.author}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      <span>Read Essay</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Private Dispatch Newsletter + Editorial CTA Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* CTA Banner */}
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-gradient-teal-forest text-[#FFFDF8] p-8 sm:p-11 flex flex-col justify-between border border-[#F3EBDD]/14 shadow-[0_24px_60px_-18px_rgba(11,43,43,0.48)]">
            <div className="relative z-10">
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#E8A34F] mb-3">
                Begin Your Next Chapter
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium leading-tight text-balance">
                Ready to acquire or privately represent a remarkable residence?
              </h2>
              <p className="mt-3.5 text-[15px] text-[#F3EBDD]/80 max-w-lg leading-relaxed">
                Explore our live portfolio or invite a {branding.agencyName} managing partner to prepare a confidential architectural valuation of your property.
              </p>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold shadow-md transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Explore Properties</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onListPropertyClick}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/20 text-[#FFFDF8] border border-[#FFFDF8]/25 text-[14px] font-medium transition-colors cursor-pointer"
              >
                <span>List Your Property</span>
              </button>
            </div>
          </div>

          {/* Newsletter Card */}
          <div className="lg:col-span-5 card-surface rounded-2xl p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
                Private Dispatch
              </p>
              <h3 className="font-display text-2xl sm:text-[28px] font-medium text-[#0B2B2B] dark:text-[#FFFDF8] leading-snug">
                Receive off-market previews before public release
              </h3>
              <p className="mt-3 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                A quiet fortnightly briefing covering private listings, architectural essays, and city price-per-square-foot benchmarks.
              </p>
            </div>

            <div className="mt-7">
              {subscribedEmail ? (
                <div
                  role="status"
                  className="rounded-xl p-4 bg-[#9DB4A0]/20 dark:bg-[#9DB4A0]/15 border border-[#9DB4A0]/40 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#0B2B2B] dark:text-[#E8A34F] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[14px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      You are subscribed to Private Dispatch
                    </p>
                    <p className="text-[13px] text-[#6B6B6B] dark:text-[#A9BBB4] mt-0.5">
                      Next edition will arrive at {subscribedEmail}.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-3">
                  <div>
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address for Private Dispatch newsletter
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError('');
                      }}
                      placeholder="your.name@domain.com"
                      aria-invalid={Boolean(newsletterError)}
                      className="w-full h-12 px-4 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-[14px] text-[#1B1B1B] dark:text-[#FFFDF8] placeholder:text-[#6B6B6B]/80 dark:placeholder:text-[#A9BBB4]/70 focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                    />
                    {newsletterError && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#C8643C] dark:text-[#E8A34F] font-medium">
                        {newsletterError}
                      </p>
                    )}
                  </div>
                  <label className="flex items-start gap-2 text-[11px] text-[#6B6B6B] dark:text-[#A9BBB4] cursor-pointer leading-relaxed">
                    <input
                      type="checkbox"
                      checked={newsletterConsent}
                      onChange={(e) => {
                        setNewsletterConsent(e.target.checked);
                        if (newsletterError) setNewsletterError('');
                      }}
                      className="mt-0.5 w-4 h-4 accent-[#C8643C] shrink-0 cursor-pointer"
                    />
                    <span>
                      I agree to receive property briefings from {branding.legalEntityName} per the{' '}
                      <Link href="/legal/privacy" className="underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#0B2B2B] hover:bg-[#123C3A] dark:bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    Subscribe to Dispatch
                  </button>
                </form>
              )}
              <p className="mt-3 text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                No syndication or third-party sharing. Unsubscribe anytime.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
