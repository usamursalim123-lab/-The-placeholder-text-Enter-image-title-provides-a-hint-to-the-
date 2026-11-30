'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Cookie, Home, Scale, ShieldCheck } from 'lucide-react';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';

export type LegalSlug = 'privacy' | 'terms' | 'fair-housing' | 'accessibility';

interface LegalDocumentViewProps {
  slug: LegalSlug;
}

const LEGAL_TABS: Array<{ slug: LegalSlug; label: string }> = [
  { slug: 'privacy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms of Service' },
  { slug: 'fair-housing', label: 'Fair Housing' },
  { slug: 'accessibility', label: 'Accessibility (WCAG 2.1 AA)' },
];

export default function LegalDocumentView({ slug }: LegalDocumentViewProps) {
  const { branding, market, openCookieModal, openCcpaModal } = usePortalStore();

  const license = branding.licenseNumber.trim() || market.legal.defaultLicenseNumber;
  const disclosure =
    branding.brokerageDisclosure.trim() || market.legal.brokerageDisclosure;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {branding.agencyName}</span>
            </Link>

            <div className="mt-4 flex flex-wrap gap-2">
              {LEGAL_TABS.map((tab) => (
                <Link
                  key={tab.slug}
                  href={`/legal/${tab.slug}`}
                  className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center border transition-colors ${
                    tab.slug === slug
                      ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                      : 'bg-[#FFFDF8] dark:bg-[#123C3A] text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>

          <article className="card-surface rounded-2xl p-6 sm:p-10 space-y-6 text-sm leading-relaxed text-[#1B1B1B]/90 dark:text-[#F3EBDD]/90">
            {slug === 'privacy' && (
              <>
                <header className="pb-5 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent dark:text-[#E8A34F] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>GDPR · UK-GDPR · CCPA / CPRA · PIPEDA · Privacy Act</span>
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                    Privacy Policy
                  </h1>
                  <p className="mt-2 text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Data Controller: {branding.legalEntityName} · Privacy Contact: {branding.privacyEmail}
                  </p>
                </header>

                <section className="space-y-2.5">
                  <h2 className="font-display text-xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    1. Scope &amp; White-Label Data Controller
                  </h2>
                  <p>
                    This Privacy Policy describes how <strong>{branding.legalEntityName}</strong> (&ldquo;{branding.agencyName}&rdquo;) collects, uses, and protects personal data when you search properties, calculate mortgage scenarios, request private viewings, or apply for lender pre-approval across our supported regions ({market.name} profile active).
                  </p>
                </section>

                <section className="space-y-2.5">
                  <h2 className="font-display text-xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    2. Information We Collect &amp; Explicit Consent
                  </h2>
                  <p>
                    Every viewing, valuation, and mortgage pre-approval form collects only the details you submit (name, contact details, property of interest, and optional financing profile) together with your explicit consent timestamp. You may withdraw consent or request erasure at any time by writing to{' '}
                    <span className="font-semibold">{branding.privacyEmail}</span>.
                  </p>
                </section>

                <section className="space-y-2.5">
                  <h2 className="font-display text-xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    3. Regional Rights (GDPR / UK-GDPR / CCPA / CPRA)
                  </h2>
                  <p>
                    Visitors in the EEA and United Kingdom have the right to access, rectify, export, or erase personal data and manage non-essential analytics and marketing cookies independently. California residents may exercise the right to opt out of the sale or cross-context sharing of personal information at any time.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={openCookieModal}
                      className="h-10 px-4 rounded-xl bg-brand-dark text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Cookie className="w-3.5 h-3.5 text-[#E8A34F]" />
                      <span>Manage Cookie Categories</span>
                    </button>
                    <button
                      type="button"
                      onClick={openCcpaModal}
                      className="h-10 px-4 rounded-xl border border-[#0B2B2B]/20 dark:border-[#F3EBDD]/22 text-xs font-semibold cursor-pointer"
                    >
                      Do Not Sell or Share My Personal Information
                    </button>
                  </div>
                </section>
              </>
            )}

            {slug === 'terms' && (
              <>
                <header className="pb-5 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent dark:text-[#E8A34F] flex items-center gap-1.5">
                    <Scale className="w-4 h-4" />
                    <span>Brokerage Terms &amp; Regulatory Disclosures</span>
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                    Terms of Service
                  </h1>
                  <p className="mt-2 text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Operated by {branding.legalEntityName} · License: {license}
                  </p>
                </header>

                <section className="space-y-2.5">
                  <h2 className="font-display text-xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    1. Listing Accuracy &amp; Regional Disclaimers
                  </h2>
                  <p>{disclosure}</p>
                </section>

                <section className="space-y-2.5">
                  <h2 className="font-display text-xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    2. Mortgage, Tax &amp; Stamp Duty Estimates
                  </h2>
                  <p>
                    All monthly mortgage payments, PITI estimates, UK Stamp Duty (SDLT), Canada Land Transfer Tax, Australia Stamp Duty, and European notary/purchase tax outputs are illustrative estimates only and do not constitute binding mortgage underwriting, legal advice, or tax advice. Consult a qualified local lender or solicitor prior to entering a binding contract.
                  </p>
                </section>

                <section className="space-y-2.5">
                  <h2 className="font-display text-xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    3. Governing Regulator &amp; Contact
                  </h2>
                  <p>
                    Active market profile: <strong>{market.name}</strong> ({market.legal.regulatorName}). Registered office: {branding.headquartersAddress}.
                  </p>
                </section>
              </>
            )}

            {slug === 'fair-housing' && (
              <>
                <header className="pb-5 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent dark:text-[#E8A34F] flex items-center gap-1.5">
                    <Home className="w-4 h-4" />
                    <span>Equal Housing Opportunity</span>
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                    Fair Housing &amp; Equal Opportunity Statement
                  </h1>
                </header>

                <section className="space-y-3">
                  <p>
                    <strong>{branding.legalEntityName}</strong> is fully committed to the letter and spirit of the United States Fair Housing Act (Title VIII of the Civil Rights Act of 1968), state and municipal human rights laws, and equivalent non-discrimination housing statutes across Canada, the United Kingdom, Australia, and the European Union.
                  </p>
                  <p>
                    We do not discriminate in the sale, rental, advertising, financing, or brokerage of real estate on the basis of race, color, religion, sex, disability, familial status, national origin, sexual orientation, gender identity, marital status, age, or lawful source of income.
                  </p>
                  <div className="p-4 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Reporting Concerns
                    </p>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] mt-1">
                      If you encounter any barrier or suspected discrimination, contact our Fair Housing Compliance Officer at {branding.contactEmail} or {branding.contactPhone}.
                    </p>
                  </div>
                </section>
              </>
            )}

            {slug === 'accessibility' && (
              <>
                <header className="pb-5 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent dark:text-[#E8A34F]">
                    WCAG 2.1 Level AA · ADA Compliance
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                    Digital Accessibility Statement
                  </h1>
                </header>

                <section className="space-y-3">
                  <p>
                    <strong>{branding.agencyName}</strong> is committed to ensuring digital accessibility for people with disabilities in accordance with the Web Content Accessibility Guidelines (<strong>WCAG 2.1 Level AA</strong>), the Americans with Disabilities Act (<strong>ADA</strong>), and the European Accessibility Act.
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Full keyboard navigation across search filters, property lightboxes, mortgage sliders, and modals.</li>
                    <li>High-contrast typography in both light and dark modes with reduced-motion CSS support.</li>
                    <li>Semantic HTML landmarks, ARIA labels on interactive controls, and descriptive alt text for architectural photography.</li>
                  </ul>
                  <p>
                    Need assistance inspecting a listing or completing an application? Call our private desk at{' '}
                    <strong>{branding.contactPhone}</strong> or email{' '}
                    <strong>{branding.contactEmail}</strong>.
                  </p>
                </section>
              </>
            )}
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
