'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Home, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePortalStore } from './PortalStoreProvider';

interface FooterProps {
  onOpenListProperty?: () => void;
  onOpenAuth?: () => void;
  onSelectCity?: (city: string) => void;
}

export default function Footer({
  onOpenListProperty,
  onOpenAuth,
  onSelectCity,
}: FooterProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    market,
    branding,
    openAuthModal,
    openListPropertyModal,
    openCookieModal,
    openCcpaModal,
  } = usePortalStore();

  const handleCity = (city: string) => {
    if (onSelectCity) {
      onSelectCity(city);
    } else {
      router.push(`/buy?location=${encodeURIComponent(city)}`);
    }
  };

  const activeLicense = branding.licenseNumber.trim() || market.legal.defaultLicenseNumber;
  const activeDisclosure =
    branding.brokerageDisclosure.trim() || market.legal.brokerageDisclosure;

  return (
    <footer className="bg-brand-dark text-[#F3EBDD] border-t border-[#F3EBDD]/12">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#F3EBDD]/12">
          {/* Brand Column (100% White-Label Driven) */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#FFFDF8]"
            >
              {branding.logoDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={branding.logoDataUrl}
                  alt={`${branding.agencyName} logo`}
                  className="h-8 w-auto max-w-[160px] object-contain"
                />
              ) : (
                <span className="font-display text-2xl font-semibold tracking-tight">
                  {branding.agencyName}
                </span>
              )}
            </Link>
            <p className="mt-4 text-[14px] text-[#9DB4A0] leading-relaxed max-w-sm">
              {branding.tagline}
            </p>
            <p className="mt-4 text-[13px] text-[#F3EBDD]/80">
              {branding.contactPhone} · {branding.contactEmail}
            </p>
            <p className="mt-1 text-[12px] text-[#9DB4A0]">
              {branding.headquartersAddress}
            </p>

            {/* Social Links */}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#9DB4A0]">
              {branding.socialLinks.instagram && (
                <a
                  href={branding.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFDF8] transition-colors"
                >
                  Instagram
                </a>
              )}
              {branding.socialLinks.linkedin && (
                <a
                  href={branding.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFDF8] transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {branding.socialLinks.twitter && (
                <a
                  href={branding.socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFDF8] transition-colors"
                >
                  X / Twitter
                </a>
              )}
              {branding.socialLinks.youtube && (
                <a
                  href={branding.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFDF8] transition-colors"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-semibold text-[#FFFDF8] mb-4">
              {t('footer.explore')}
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#9DB4A0]">
              <li>
                <Link href="/buy" className="hover:text-[#FFFDF8] transition-colors">
                  {t('listings.buyTitle')}
                </Link>
              </li>
              <li>
                <Link href="/rent" className="hover:text-[#FFFDF8] transition-colors">
                  {t('listings.rentTitle')}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#FFFDF8] transition-colors">
                  {t('nav.compare')}
                </Link>
              </li>
              <li>
                <Link
                  href="/mortgage-calculator"
                  className="hover:text-[#FFFDF8] transition-colors"
                >
                  {t('mortgage.calculatorTab')}
                </Link>
              </li>
              <li>
                <Link href="/#journal" className="hover:text-[#FFFDF8] transition-colors">
                  The Journal
                </Link>
              </li>
            </ul>
          </div>

          {/* Active Market Flagship Cities */}
          <div className="lg:col-span-3">
            <h3 className="text-[13px] font-semibold text-[#FFFDF8] mb-4">
              {t('footer.corridors')} · {market.flag} {market.shortName}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[14px] text-[#9DB4A0]">
              {market.featuredCities.map((city) => (
                <li key={city}>
                  <button
                    type="button"
                    onClick={() => handleCity(city)}
                    className="hover:text-[#FFFDF8] transition-colors cursor-pointer"
                  >
                    {city}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client, Admin & Legal Compliance */}
          <div className="lg:col-span-3">
            <h3 className="text-[13px] font-semibold text-[#FFFDF8] mb-4">
              {t('footer.clientDesk')} &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#9DB4A0]">
              <li>
                <button
                  type="button"
                  onClick={onOpenListProperty ?? openListPropertyModal}
                  className="hover:text-[#FFFDF8] transition-colors cursor-pointer"
                >
                  {t('nav.listProperty')}
                </button>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#FFFDF8] transition-colors">
                  User Dashboard &amp; Saved Mortgages
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#FFFDF8] transition-colors">
                  Admin · Leads, Branding &amp; Integrations
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAuth ?? openAuthModal}
                  className="hover:text-[#FFFDF8] transition-colors cursor-pointer"
                >
                  Client Portal Sign In
                </button>
              </li>
              <li className="pt-2 border-t border-[#F3EBDD]/10">
                <button
                  type="button"
                  onClick={openCookieModal}
                  className="hover:text-[#FFFDF8] transition-colors cursor-pointer"
                >
                  {t('footer.cookieSettings')} (GDPR / UK-GDPR)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCcpaModal}
                  className="text-[#E8A34F] hover:underline transition-colors cursor-pointer text-left"
                >
                  {t('cookies.doNotSell')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Brokerage License & Regulatory Disclosure Area */}
        <div className="py-6 border-b border-[#F3EBDD]/12 space-y-2.5 text-[12px] text-[#9DB4A0]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-[#F3EBDD]/90 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#E8A34F] shrink-0" />
              <span>
                License / Registration: <strong className="text-[#FFFDF8]">{activeLicense}</strong> · {market.legal.regulatorName}
              </span>
            </p>
            {market.legal.fairHousingApplicable && (
              <Link
                href="/legal/fair-housing"
                className="inline-flex items-center gap-1.5 text-[#FFFDF8] font-semibold hover:text-[#E8A34F] transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-[#E8A34F]" />
                <span>Equal Housing Opportunity</span>
              </Link>
            )}
          </div>
          <p className="leading-relaxed max-w-5xl">{activeDisclosure}</p>
        </div>

        {/* Quiet Legal Links & Copyright Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[12px] text-[#9DB4A0]">
          <p>
            © {new Date().getFullYear()} {branding.legalEntityName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/legal/privacy" className="hover:text-[#FFFDF8]">
              {t('footer.privacyPolicy')}
            </Link>
            <Link href="/legal/terms" className="hover:text-[#FFFDF8]">
              {t('footer.termsOfService')}
            </Link>
            <Link href="/legal/fair-housing" className="hover:text-[#FFFDF8]">
              {t('footer.fairHousing')}
            </Link>
            <Link href="/legal/accessibility" className="hover:text-[#FFFDF8]">
              {t('footer.accessibility')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
