'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Globe,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  getMarketProfile,
  MARKET_LIST,
  type AreaUnit,
  type MarketId,
  type SupportedLanguage,
} from '@/config/markets';
import { CURRENCY_LIST, type CurrencyCode } from '@/lib/currency';
import { LANGUAGE_OPTIONS } from '@/lib/i18n';
import { usePortalStore } from './PortalStoreProvider';

interface NavbarProps {
  transparentOverHero?: boolean;
  onOpenAuth?: () => void;
  onOpenListProperty?: () => void;
}

export default function Navbar({
  transparentOverHero = false,
  onOpenAuth,
  onOpenListProperty,
}: NavbarProps) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const {
    isDark,
    toggleTheme,
    marketId,
    market,
    setMarketId,
    currency,
    setCurrency,
    areaUnit,
    setAreaUnit,
    language,
    setLanguage,
    suggestedMarketId,
    acceptSuggestedMarket,
    dismissSuggestedMarket,
    branding,
    signedInUser,
    savedIds,
    compareIds,
    unreadNotificationCount,
    openAuthModal,
    openListPropertyModal,
  } = usePortalStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const regionPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!regionOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        regionPopoverRef.current &&
        !regionPopoverRef.current.contains(e.target as Node)
      ) {
        setRegionOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [regionOpen]);

  const primaryLinks = [
    { href: '/buy', label: t('nav.buy') },
    { href: '/rent', label: t('nav.rent') },
    { href: '/mortgage-calculator', label: t('nav.mortgage') },
    { href: '/compare', label: t('nav.compare') },
    { href: '/dashboard', label: t('nav.dashboard') },
  ];

  const isLightOnHero = transparentOverHero && !scrolled;
  const handleAuth = onOpenAuth ?? openAuthModal;
  const handleListProp = onOpenListProperty ?? openListPropertyModal;
  const suggestedProfile = suggestedMarketId
    ? getMarketProfile(suggestedMarketId)
    : null;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
        !isLightOnHero
          ? 'bg-[#FFFDF8]/92 dark:bg-[#0B2B2B]/92 backdrop-blur-xl border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14 shadow-[0_8px_30px_rgba(11,43,43,0.10)]'
          : 'bg-gradient-to-b from-[#0B2B2B]/70 via-[#0B2B2B]/35 to-transparent'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 md:h-[74px] flex items-center justify-between gap-4">
        {/* Zone 1: White-Label Brand Logo or Wordmark */}
        <Link
          href="/"
          className={`flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] rounded-md ${
            isLightOnHero
              ? 'text-[#FFFDF8]'
              : 'text-[#0B2B2B] dark:text-[#FFFDF8]'
          }`}
        >
          {branding.logoDataUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={branding.logoDataUrl}
              alt={`${branding.agencyName} logo`}
              className="h-8 w-auto max-w-[140px] object-contain"
            />
          ) : (
            <span className="font-display text-2xl md:text-[26px] font-semibold tracking-tight">
              {branding.agencyName}
            </span>
          )}
        </Link>

        {/* Zone 2: 5 Concise Single-Line Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {primaryLinks.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === '/mortgage-calculator' &&
                pathname === '/emi-calculator') ||
              (item.href !== '/' && pathname?.startsWith(`${item.href}/`));
            const suffix =
              item.href === '/compare' && compareIds.length > 0
                ? ` (${compareIds.length})`
                : '';
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-[14px] font-medium whitespace-nowrap shrink-0 py-1 transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] rounded-sm ${
                  active ? 'after:w-full' : 'after:w-0 hover:after:w-full'
                } ${
                  isLightOnHero
                    ? 'text-[#FFFDF8]/92 hover:text-[#FFFDF8] after:bg-[#E8A34F]'
                    : active
                      ? 'text-brand-accent dark:text-[#E8A34F] after:bg-[#C8643C] dark:after:bg-[#E8A34F]'
                      : 'text-[#1B1B1B]/80 hover:text-[#0B2B2B] dark:text-[#F3EBDD]/85 dark:hover:text-[#FFFDF8] after:bg-[#C8643C] dark:after:bg-[#E8A34F]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>
                    {item.label}
                    {suffix}
                  </span>
                  {item.href === '/dashboard' && unreadNotificationCount > 0 && (
                    <span
                      aria-label={`${unreadNotificationCount} unread notifications`}
                      className="w-2 h-2 rounded-full bg-[#C8643C] dark:bg-[#E8A34F]"
                    />
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Market / Currency / Language / Unit Selector, Theme, Sign In */}
        <div className="flex items-center gap-2 shrink-0">
          <div ref={regionPopoverRef} className="relative">
            <button
              type="button"
              onClick={() => setRegionOpen((prev) => !prev)}
              aria-label="Market, currency, language and unit settings"
              aria-expanded={regionOpen}
              className={`h-10 px-3 rounded-xl text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] ${
                isLightOnHero
                  ? 'bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 text-[#FFFDF8] border border-[#FFFDF8]/22'
                  : 'bg-[#0B2B2B]/6 hover:bg-[#0B2B2B]/12 text-[#0B2B2B] dark:bg-[#FFFDF8]/10 dark:hover:bg-[#FFFDF8]/18 dark:text-[#FFFDF8] border border-[#0B2B2B]/10 dark:border-[#FFFDF8]/15'
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>
                {market.flag} {market.id}
              </span>
              <span className="hidden sm:inline opacity-60">·</span>
              <span className="hidden sm:inline">{currency}</span>
              <span className="hidden xl:inline opacity-60">·</span>
              <span className="hidden xl:inline uppercase">{language}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            <AnimatePresence>
              {regionOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-[310px] sm:w-[340px] rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 shadow-2xl p-4 space-y-4 z-50 text-[#1B1B1B] dark:text-[#FFFDF8]"
                >
                  {/* Market Country Profile */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
                      Market Profile (Country)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {MARKET_LIST.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setMarketId(m.id, { syncDefaults: true });
                            setRegionOpen(false);
                          }}
                          className={`px-2 py-2 rounded-xl text-xs font-semibold border text-left transition-colors cursor-pointer ${
                            marketId === m.id
                              ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                              : 'border-[#0B2B2B]/12 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                          }`}
                        >
                          <span className="mr-1">{m.flag}</span>
                          <span>{m.id}</span>
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Active: <strong>{market.name}</strong> ({market.rentPeriod === 'week' ? 'Weekly rent' : 'Monthly rent'})
                    </p>
                  </div>

                  {/* Currency & Units */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <div>
                      <label
                        htmlFor="nav-currency-select"
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-1.5"
                      >
                        Currency
                      </label>
                      <select
                        id="nav-currency-select"
                        aria-label="Select display currency"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                        className="w-full h-9 px-2.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs font-semibold cursor-pointer"
                      >
                        {CURRENCY_LIST.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-1.5">
                        Area Unit
                      </p>
                      <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70">
                        {(['sqft', 'sqm'] as AreaUnit[]).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setAreaUnit(u)}
                            className={`h-8 rounded-lg text-xs font-semibold cursor-pointer ${
                              areaUnit === u
                                ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                                : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                            }`}
                          >
                            {u === 'sqft' ? 'sq ft' : 'sq m'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Language Switcher (react-i18next) */}
                  <div className="pt-2 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-1.5">
                      Language (i18n)
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setLanguage(opt.code as SupportedLanguage)}
                          aria-label={`Switch language to ${opt.nativeLabel}`}
                          className={`h-8 rounded-lg text-xs font-semibold border cursor-pointer ${
                            language === opt.code
                              ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                              : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] cursor-pointer ${
              isLightOnHero
                ? 'bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 text-[#FFFDF8] border border-[#FFFDF8]/20'
                : 'bg-[#0B2B2B]/6 hover:bg-[#0B2B2B]/12 text-[#0B2B2B] dark:bg-[#FFFDF8]/10 dark:hover:bg-[#FFFDF8]/18 dark:text-[#FFFDF8] border border-[#0B2B2B]/10 dark:border-[#FFFDF8]/15'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleAuth}
            className={`hidden sm:inline-flex items-center gap-2 px-4 h-10 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] cursor-pointer ${
              isLightOnHero
                ? 'bg-[#FFFDF8] text-[#0B2B2B] hover:bg-[#F3EBDD] shadow-sm'
                : 'bg-gradient-copper-amber text-[#FFFDF8] shadow-sm'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>
              {signedInUser
                ? `${signedInUser}${savedIds.size > 0 ? ` (${savedIds.size})` : ''}`
                : savedIds.size > 0
                  ? `${t('nav.signIn')} (${savedIds.size})`
                  : t('nav.signIn')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`lg:hidden w-10 h-10 rounded-xl flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] cursor-pointer ${
              isLightOnHero
                ? 'bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 text-[#FFFDF8] border border-[#FFFDF8]/20'
                : 'bg-[#0B2B2B]/6 hover:bg-[#0B2B2B]/12 text-[#0B2B2B] dark:bg-[#FFFDF8]/10 dark:text-[#FFFDF8]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Auto-Detected Market Suggestion Bar */}
      {suggestedProfile && suggestedProfile.id !== marketId && (
        <div className="bg-brand-dark text-[#FFFDF8] border-t border-[#F3EBDD]/15 px-4 py-2 text-xs">
          <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2">
              <span>{suggestedProfile.flag}</span>
              <span>
                <strong>{t('geo.detected', { market: suggestedProfile.name })}</strong>{' '}
                {t('geo.prompt', {
                  market: suggestedProfile.shortName,
                  currency: suggestedProfile.currency,
                  unit: suggestedProfile.defaultAreaUnit === 'sqm' ? 'm²' : 'sq ft',
                })}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={acceptSuggestedMarket}
                className="px-3 py-1 rounded-lg bg-gradient-copper-amber text-[#FFFDF8] font-semibold cursor-pointer"
              >
                {t('geo.switchBtn', { market: suggestedProfile.shortName })}
              </button>
              <button
                type="button"
                onClick={dismissSuggestedMarket}
                className="px-2.5 py-1 rounded-lg border border-[#F3EBDD]/25 text-[#F3EBDD]/85 hover:text-[#FFFDF8] cursor-pointer"
              >
                {t('geo.keepBtn', { current: market.shortName })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-[#FFFDF8] dark:bg-[#0B2B2B] border-b border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 px-6 py-5 shadow-xl"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {primaryLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-[15px] font-medium text-[#1B1B1B] dark:text-[#FFFDF8] border-b border-[#0B2B2B]/8 dark:border-[#F3EBDD]/10 flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  {item.href === '/compare' && compareIds.length > 0 && (
                    <span className="text-xs font-semibold text-brand-accent dark:text-[#E8A34F]">
                      {compareIds.length}/4
                    </span>
                  )}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-3 text-[15px] font-medium text-[#1B1B1B] dark:text-[#FFFDF8] border-b border-[#0B2B2B]/8 dark:border-[#F3EBDD]/10 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-brand-accent dark:text-[#E8A34F]" />
                <span>Admin · Leads, Branding &amp; Integrations</span>
              </Link>
              <div className="pt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleAuth();
                  }}
                  className="w-full h-11 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>
                    {signedInUser
                      ? `Account: ${signedInUser}`
                      : `${t('nav.signIn')} / Client Portal`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleListProp();
                  }}
                  className="w-full h-11 rounded-xl border border-[#0B2B2B]/20 dark:border-[#F3EBDD]/25 text-[#0B2B2B] dark:text-[#FFFDF8] text-sm font-medium cursor-pointer"
                >
                  {t('nav.listProperty')}
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
