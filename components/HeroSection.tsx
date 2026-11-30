'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowUpRight,
  BedDouble,
  Building2,
  MapPin,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'motion/react';
import type { HeroStat, ListingMode, Property, PropertyCategory, SearchFilters } from '@/lib/types';
import { getBudgetOptions } from '@/lib/propertyFilter';
import { formatArea, formatPropertyPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';

interface HeroSectionProps {
  stats: HeroStat[];
  spotlightProperty: Property;
  secondarySpotlight: Property;
  filters: SearchFilters;
  onFiltersChange: (next: SearchFilters) => void;
  onSearchSubmit: (next: SearchFilters) => void;
  onExploreClick: () => void;
  onListPropertyClick: () => void;
  onSelectProperty: (property: Property) => void;
}

const PROPERTY_TYPES: Array<PropertyCategory | 'All'> = [
  'All',
  'Apartment',
  'Villa',
  'House',
  'Penthouse',
  'Plot',
  'Commercial',
];

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const duration = 900;
    const startTime = performance.now();
    const startVal = Math.floor(value * 0.65);

    let rafId = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + (value - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span className="tabular-nums">
      {displayValue.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}

export default function HeroSection({
  stats,
  spotlightProperty,
  secondarySpotlight,
  filters,
  onFiltersChange,
  onSearchSubmit,
  onExploreClick,
  onListPropertyClick,
  onSelectProperty,
}: HeroSectionProps) {
  const { t } = useTranslation();
  const { market, currency, areaUnit, branding, language } = usePortalStore();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);

  const budgetOptions = getBudgetOptions(filters.mode);

  const handleModeChange = (mode: ListingMode) => {
    const next: SearchFilters = {
      ...filters,
      mode,
      budget: 'any',
    };
    onFiltersChange(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(filters);
  };

  const isCustomHeadline =
    branding.heroHeadline.trim() &&
    branding.heroHeadline !== 'Find a home that feels like yours';
  const displayedHeadline =
    isCustomHeadline || language === 'en'
      ? branding.heroHeadline
      : t('hero.headline');

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-[92vh] w-full overflow-hidden flex flex-col justify-between pt-20 sm:pt-24 pb-10 sm:pb-12 bg-[#0B2B2B]"
    >
      {/* Parallax Cinematic Backdrop (Supports Image or Looping Video from White-Label Studio) */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        {branding.heroMediaType === 'video' && branding.heroMediaUrl ? (
          <video
            src={branding.heroMediaUrl}
            autoPlay
            muted
            loop
            playsInline
            poster="/images/hero-luxury-residence.jpg"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <Image
            src={branding.heroMediaUrl || '/images/hero-luxury-residence.jpg'}
            alt="Architectural luxury estate at twilight"
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center"
          />
        )}
        {/* Ink Teal to Deep Forest Measured Contrast Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(115deg, rgba(11, 43, 43, 0.88) 0%, rgba(18, 60, 58, 0.68) 48%, rgba(11, 43, 43, 0.56) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56"
          style={{
            background:
              'linear-gradient(to top, rgba(11, 43, 43, 0.94) 0%, rgba(11, 43, 43, 0.45) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Main Hero Grid */}
      <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 pt-4 md:pt-12 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Editorial Headline, Subline & CTAs */}
          <div className="lg:col-span-7 xl:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-[12px] sm:text-[13px] font-medium tracking-[0.06em] sm:tracking-[0.14em] text-[#E8A34F] mb-3.5 sm:mb-4"
            >
              {market.flag} {market.name} · {t('hero.eyebrow')}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.5rem,4.9vw,4.35rem)] leading-[1.06] font-medium text-[#FFFDF8] tracking-[-0.02em] text-balance max-w-2xl"
            >
              {displayedHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-lg text-[#F3EBDD]/85 leading-relaxed max-w-xl"
            >
              {language === 'en' ? branding.heroSubheadline : t('hero.subheadline')}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[15px] font-medium shadow-[0_12px_28px_-6px_rgba(200,100,60,0.48)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t('hero.exploreCta')}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onListPropertyClick}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/20 text-[#FFFDF8] border border-[#FFFDF8]/28 backdrop-blur-md text-[15px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t('hero.listCta')}</span>
              </button>
            </motion.div>

            {/* Animated Metric Counters */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 pt-7 border-t border-[#F3EBDD]/18 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl"
            >
              {stats.map((stat) => (
                <div key={stat.id}>
                  <p className="font-display text-2xl sm:text-[28px] font-semibold text-[#FFFDF8] leading-none">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#9DB4A0] font-normal">
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Column: Subtle Floating Architectural Property Cards (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col items-end gap-4">
            <motion.button
              type="button"
              onClick={() => onSelectProperty(spotlightProperty)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              className="group text-left w-full max-w-[350px] rounded-2xl overflow-hidden bg-[#123C3A]/80 backdrop-blur-xl border border-[#F3EBDD]/18 shadow-[0_24px_56px_-16px_rgba(0,0,0,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] cursor-pointer"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#0B2B2B]">
                <Image
                  src={spotlightProperty.image}
                  alt={spotlightProperty.title}
                  fill
                  sizes="350px"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[12px] text-[#E8A34F] font-medium">
                      Featured Residence · {spotlightProperty.city}
                    </p>
                    <p className="font-display text-lg text-[#FFFDF8] leading-snug">
                      {spotlightProperty.title}
                    </p>
                  </div>
                  <span className="font-semibold text-[15px] text-[#FFFDF8] tabular-nums whitespace-nowrap">
                    {formatPropertyPrice(spotlightProperty.price, spotlightProperty.mode, currency, market, { compact: true })}
                  </span>
                </div>
              </div>
              <div className="px-4 py-3 flex items-center justify-between text-[12px] text-[#F3EBDD]/80">
                <span>
                  {spotlightProperty.category} · {spotlightProperty.bedrooms} Beds ·{' '}
                  {formatArea(spotlightProperty.sqft, areaUnit, market.locale)}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#E8A34F] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => onSelectProperty(secondarySpotlight)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -3 }}
              className="group text-left w-full max-w-[310px] mr-6 rounded-2xl p-3 bg-[#FFFDF8]/10 backdrop-blur-xl border border-[#F3EBDD]/18 flex items-center gap-3.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] cursor-pointer"
            >
              <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#123C3A]">
                <Image
                  src={secondarySpotlight.image}
                  alt={secondarySpotlight.title}
                  fill
                  sizes="64px"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-[#9DB4A0] truncate">
                  {secondarySpotlight.neighborhood}, {secondarySpotlight.city}
                </p>
                <p className="font-display text-[15px] text-[#FFFDF8] truncate">
                  {secondarySpotlight.title}
                </p>
                <p className="text-[13px] font-medium text-[#E8A34F] tabular-nums mt-0.5">
                  {formatPropertyPrice(secondarySpotlight.price, secondarySpotlight.mode, currency, market, { compact: true })} · {secondarySpotlight.bedrooms} Beds
                </p>
              </div>
            </motion.button>
          </div>
        </div>

        {/* Floating Glass Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 lg:mt-12"
        >
          <form
            onSubmit={handleSubmit}
            aria-label="Property Search"
            className="glass-search-bar rounded-2xl border border-[#FFFDF8]/45 p-4 sm:p-5"
          >
            {/* Buy / Rent Segmented Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
              <div
                role="tablist"
                aria-label="Listing Mode"
                className="inline-flex items-center p-1 rounded-xl bg-[#0B2B2B]/8 dark:bg-[#0B2B2B]/65"
              >
                {(['buy', 'rent'] as ListingMode[]).map((mode) => {
                  const active = filters.mode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleModeChange(mode)}
                      className={`px-5 h-9 rounded-lg text-[13px] font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C] dark:text-[#FFFDF8] shadow-sm'
                          : 'text-[#1B1B1B]/75 hover:text-[#0B2B2B] dark:text-[#F3EBDD]/75 dark:hover:text-[#FFFDF8]'
                      }`}
                    >
                      {mode === 'buy' ? 'Buy' : 'Rent'}
                    </button>
                  );
                })}
              </div>

              <p className="text-[13px] text-[#6B6B6B] dark:text-[#A9BBB4] hidden sm:block">
                Search verified residences by city, architectural typology, budget, and suite count
              </p>
            </div>

            {/* Search Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
              {/* Location */}
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-location"
                  className="block text-[12px] font-medium text-[#6B6B6B] dark:text-[#A9BBB4] mb-1.5"
                >
                  Location or Neighborhood
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-location"
                    type="text"
                    value={filters.location}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, location: e.target.value })
                    }
                    placeholder="Malibu, New York, Miami..."
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 text-[14px] text-[#1B1B1B] dark:text-[#FFFDF8] placeholder:text-[#6B6B6B]/80 dark:placeholder:text-[#A9BBB4]/70 focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                  />
                </div>
              </div>

              {/* Property Type */}
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-type"
                  className="block text-[12px] font-medium text-[#6B6B6B] dark:text-[#A9BBB4] mb-1.5"
                >
                  Property Type
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="hero-type"
                    value={filters.category}
                    onChange={(e) =>
                      onFiltersChange({
                        ...filters,
                        category: e.target.value as PropertyCategory | 'All',
                      })
                    }
                    className="w-full h-11 pl-10 pr-8 rounded-xl bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 text-[14px] text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C] cursor-pointer"
                  >
                    {PROPERTY_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">
                        {type === 'All' ? 'All Property Types' : type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Budget */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-budget"
                  className="block text-[12px] font-medium text-[#6B6B6B] dark:text-[#A9BBB4] mb-1.5"
                >
                  Budget
                </label>
                <div className="relative">
                  <SlidersHorizontal className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="hero-budget"
                    value={filters.budget}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, budget: e.target.value })
                    }
                    className="w-full h-11 pl-10 pr-6 rounded-xl bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 text-[14px] text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C] cursor-pointer"
                  >
                    {budgetOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bedrooms */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-bedrooms"
                  className="block text-[12px] font-medium text-[#6B6B6B] dark:text-[#A9BBB4] mb-1.5"
                >
                  Bedrooms
                </label>
                <div className="relative">
                  <BedDouble className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="hero-bedrooms"
                    value={filters.bedrooms}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, bedrooms: e.target.value })
                    }
                    className="w-full h-11 pl-10 pr-6 rounded-xl bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 text-[14px] text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C] cursor-pointer"
                  >
                    <option value="any" className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">Any Beds</option>
                    <option value="2" className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">2+ Beds</option>
                    <option value="3" className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">3+ Beds</option>
                    <option value="4" className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">4+ Beds</option>
                    <option value="5" className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">5+ Beds</option>
                  </select>
                </div>
              </div>

              {/* Search Submit */}
              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full h-11 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(200,100,60,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] whitespace-nowrap cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <div className="relative z-10 mt-8 flex justify-center">
        <a
          href="#properties"
          aria-label="Scroll to Featured Residences"
          className="inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.12em] text-[#F3EBDD]/75 hover:text-[#FFFDF8] transition-colors py-1 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
