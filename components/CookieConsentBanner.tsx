'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePortalStore } from './PortalStoreProvider';

export default function CookieConsentBanner() {
  const { t } = useTranslation();
  const {
    branding,
    market,
    cookiePrefs,
    updateCookiePrefs,
    cookieModalOpen,
    openCookieModal,
    closeCookieModal,
    ccpaModalOpen,
    closeCcpaModal,
  } = usePortalStore();

  const [analyticsDraft, setAnalyticsDraft] = useState(cookiePrefs.analytics);
  const [marketingDraft, setMarketingDraft] = useState(cookiePrefs.marketing);
  const [ccpaSaved, setCcpaSaved] = useState(false);

  const handleOpenCustomize = () => {
    setAnalyticsDraft(cookiePrefs.analytics);
    setMarketingDraft(cookiePrefs.marketing);
    openCookieModal();
  };

  return (
    <>
      {/* GDPR / UK-GDPR / CCPA First-Visit Banner */}
      {!cookiePrefs.decided && !cookieModalOpen && (
        <aside
          aria-label="Cookie consent notice"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-lg z-[70] rounded-2xl bg-[#FFFDF8]/96 dark:bg-[#0B2B2B]/96 backdrop-blur-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 shadow-[0_24px_60px_-14px_rgba(11,43,43,0.35)] p-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C8643C]/12 dark:bg-[#E8A34F]/18 flex items-center justify-center shrink-0 text-[#C8643C] dark:text-[#E8A34F]">
              <Cookie className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                  {t('cookies.title')}
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
                  {market.legal.ukGdprApplicable
                    ? 'UK-GDPR'
                    : market.legal.gdprApplicable
                      ? 'GDPR'
                      : market.legal.ccpaApplicable
                        ? 'CCPA / CPRA'
                        : 'Privacy'}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                {t('cookies.description')}{' '}
                <Link
                  href="/legal/privacy"
                  className="underline text-[#0B2B2B] dark:text-[#E8A34F]"
                >
                  {t('footer.privacyPolicy')}
                </Link>
                .
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateCookiePrefs({
                      decided: true,
                      analytics: true,
                      marketing: true,
                    })
                  }
                  className="h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                >
                  {t('cookies.acceptAll')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateCookiePrefs({
                      decided: true,
                      analytics: false,
                      marketing: false,
                    })
                  }
                  className="h-9 px-3.5 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] cursor-pointer hover:bg-[#0B2B2B]/5 dark:hover:bg-[#FFFDF8]/10"
                >
                  {t('cookies.rejectOptional')}
                </button>
                <button
                  type="button"
                  onClick={handleOpenCustomize}
                  className="h-9 px-3 rounded-xl text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8] inline-flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{t('cookies.customize')}</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Granular GDPR / UK-GDPR Preferences Modal */}
      {cookieModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-prefs-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#0B2B2B]/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 shadow-2xl overflow-hidden">
            <div className="bg-brand-dark text-[#FFFDF8] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8A34F] font-semibold">
                  {branding.agencyName} · Privacy Center
                </p>
                <h3 id="cookie-prefs-title" className="font-display text-xl font-medium">
                  {t('cookies.title')}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeCookieModal}
                aria-label="Close cookie preferences"
                className="w-8 h-8 rounded-lg bg-[#FFFDF8]/10 hover:bg-[#FFFDF8]/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="p-4 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/50 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Strictly Necessary Cookies
                  </p>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] mt-1">
                    Required for market selection, saved searches, mortgage state, and security. Cannot be disabled.
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#0B2B2B] dark:text-[#9DB4A0] shrink-0">
                  Always On
                </span>
              </div>

              <label className="p-4 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Analytics &amp; Performance (GA4)
                  </p>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] mt-1">
                    Helps measure property search speed, neighborhood demand, and virtual tour engagement.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsDraft}
                  onChange={(e) => setAnalyticsDraft(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#C8643C] cursor-pointer"
                />
              </label>

              <label className="p-4 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Marketing &amp; Property Retargeting
                  </p>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] mt-1">
                    Used to surface tailored off-market launches and relevant regional mortgage offers.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={marketingDraft}
                  onChange={(e) => setMarketingDraft(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#C8643C] cursor-pointer"
                />
              </label>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    updateCookiePrefs({
                      decided: true,
                      analytics: false,
                      marketing: false,
                    });
                    closeCookieModal();
                  }}
                  className="h-10 px-4 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold cursor-pointer"
                >
                  {t('cookies.rejectOptional')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateCookiePrefs({
                      decided: true,
                      analytics: analyticsDraft,
                      marketing: marketingDraft,
                    });
                    closeCookieModal();
                  }}
                  className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                >
                  {t('cookies.savePrefs')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CCPA / CPRA Do Not Sell or Share Modal */}
      {ccpaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ccpa-modal-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#0B2B2B]/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 shadow-2xl overflow-hidden">
            <div className="bg-brand-dark text-[#FFFDF8] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8A34F] font-semibold">
                  CCPA / CPRA Privacy Rights
                </p>
                <h3 id="ccpa-modal-title" className="font-display text-xl font-medium">
                  {t('cookies.doNotSell')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCcpaSaved(false);
                  closeCcpaModal();
                }}
                aria-label="Close CCPA notice"
                className="w-8 h-8 rounded-lg bg-[#FFFDF8]/10 hover:bg-[#FFFDF8]/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                Under the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA), California residents have the right to opt out of the sale or cross-context behavioral sharing of personal information by {branding.legalEntityName}.
              </p>

              <label className="p-4 rounded-xl border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Opt Out of Sale or Sharing
                  </p>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] mt-1">
                    Disables third-party marketing pixels and cross-context advertising identifiers in this browser.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={cookiePrefs.ccpaDoNotSell}
                  onChange={(e) => {
                    updateCookiePrefs({
                      decided: true,
                      ccpaDoNotSell: e.target.checked,
                      marketing: e.target.checked ? false : cookiePrefs.marketing,
                    });
                    setCcpaSaved(true);
                  }}
                  className="mt-1 w-4 h-4 accent-[#C8643C] cursor-pointer"
                />
              </label>

              {ccpaSaved && (
                <div className="flex items-center gap-2 text-xs font-medium text-[#0B2B2B] dark:text-[#9DB4A0] p-3 rounded-xl bg-[#9DB4A0]/18">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Your CCPA / CPRA preference has been recorded in this browser.</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Link
                  href="/legal/privacy"
                  onClick={closeCcpaModal}
                  className="text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] inline-flex items-center gap-1 hover:underline"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Read Full Privacy Policy</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setCcpaSaved(false);
                    closeCcpaModal();
                  }}
                  className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
