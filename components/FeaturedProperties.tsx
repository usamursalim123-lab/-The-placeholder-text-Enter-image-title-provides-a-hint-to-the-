'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  RotateCcw,
  Scale,
} from 'lucide-react';
import type { Property, SearchFilters } from '@/lib/types';
import { calculateDefaultPropertyEmi } from '@/lib/mortgage';
import { formatArea, formatPropertyPrice, formatUsdPrice } from '@/lib/currency';
import { isFilterActive } from '@/lib/propertyFilter';
import { usePortalStore } from './PortalStoreProvider';

interface FeaturedPropertiesProps {
  properties: Property[];
  filters: SearchFilters;
  savedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  onResetFilters: () => void;
  onModeQuickSwitch: (mode: 'buy' | 'rent') => void;
}

export default function FeaturedProperties({
  properties,
  filters,
  savedIds,
  onToggleSave,
  onResetFilters,
  onModeQuickSwitch,
}: FeaturedPropertiesProps) {
  const { currency, market, areaUnit, compareIds, toggleCompare } = usePortalStore();
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const filteredActive = isFilterActive(filters);

  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [
    filters.mode,
    filters.location,
    filters.category,
    filters.budget,
    filters.bedrooms,
  ]);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(340, el.clientWidth * 0.72);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section id="properties" className="py-20 sm:py-24 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        {/* Section Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
              Curated Portfolio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-medium text-[#0B2B2B] dark:text-[#FFFDF8] text-balance">
              {filteredActive ? 'Matching Residences' : 'Featured Properties'}
            </h2>
            <p className="mt-3 text-[15px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-xl">
              {filteredActive
                ? `Showing ${properties.length} ${properties.length === 1 ? 'residence' : 'residences'} for ${filters.mode === 'buy' ? 'purchase' : 'private lease'}${filters.location ? ` in “${filters.location}”` : ''}${filters.category !== 'All' ? ` · ${filters.category}` : ''}.`
                : 'Hand-selected residences evaluated for architectural merit, daylight orientation, and long-term neighborhood value.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Quick Buy / Rent Switch */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
              <button
                type="button"
                onClick={() => onModeQuickSwitch('buy')}
                className={`px-4 h-9 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                  filters.mode === 'buy'
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                    : 'text-[#6B6B6B] dark:text-[#A9BBB4] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]'
                }`}
              >
                For Sale
              </button>
              <button
                type="button"
                onClick={() => onModeQuickSwitch('rent')}
                className={`px-4 h-9 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                  filters.mode === 'rent'
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                    : 'text-[#6B6B6B] dark:text-[#A9BBB4] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]'
                }`}
              >
                For Lease
              </button>
            </div>

            <Link
              href={filters.mode === 'rent' ? '/rent' : '/buy'}
              className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-[13px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] hover:border-[#C8643C] transition-colors"
            >
              <span>All {filters.mode === 'rent' ? 'Rentals' : 'Buy Listings'}</span>
              <ArrowUpRight className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
            </Link>

            {filteredActive && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-[13px] font-medium text-[#0B2B2B] dark:text-[#FFFDF8] hover:bg-[#0B2B2B]/5 dark:hover:bg-[#FFFDF8]/8 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            {/* Carousel Controls */}
            {properties.length > 0 && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel('prev')}
                  aria-label="Previous featured properties"
                  className="w-11 h-11 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 bg-[#FFFDF8] dark:bg-[#123C3A] text-[#0B2B2B] dark:text-[#FFFDF8] hover:border-[#C8643C] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel('next')}
                  aria-label="Next featured properties"
                  className="w-11 h-11 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 bg-[#FFFDF8] dark:bg-[#123C3A] text-[#0B2B2B] dark:text-[#FFFDF8] hover:border-[#C8643C] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Empty State */}
        {properties.length === 0 ? (
          <div className="card-surface rounded-2xl p-10 sm:p-14 text-center">
            <h3 className="font-display text-2xl text-[#0B2B2B] dark:text-[#FFFDF8]">
              No residences match your current brief
            </h3>
            <p className="mt-2.5 text-[15px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md mx-auto">
              Try broadening your location, budget, or bedroom requirements—or reset filters to explore our full curated collection.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>View All Residences</span>
            </button>
          </div>
        ) : (
          <div
            ref={carouselRef}
            data-testid="featured-properties-track"
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-5 sm:-mx-2 sm:px-2 no-scrollbar"
          >
            {properties.map((property) => {
              const isSaved = savedIds.has(property.id);
              const isCompared = compareIds.includes(property.id);
              const monthlyEmi =
                property.mode === 'buy'
                  ? calculateDefaultPropertyEmi(
                      property.price,
                      market.mortgage.defaultDownPaymentPercent,
                      market.mortgage.defaultRate,
                      market.mortgage.defaultTenureYears
                    )
                  : null;

              return (
                <article
                  key={property.id}
                  className="group snap-start shrink-0 w-[86vw] sm:w-[375px] lg:w-[404px] card-surface rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-1"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#123C3A]">
                    <Link href={`/properties/${property.id}`} className="relative block w-full h-full">
                      <Image
                        src={property.image}
                        alt={`${property.title} in ${property.neighborhood}, ${property.city}`}
                        fill
                        sizes="(max-width: 640px) 86vw, 404px"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/65 via-transparent to-[#0B2B2B]/15 pointer-events-none" />

                    {/* Top-right Actions: Compare + Wishlist */}
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(property.id)}
                        aria-label={
                          isCompared
                            ? `Remove ${property.title} from compare`
                            : `Add ${property.title} to compare`
                        }
                        aria-pressed={isCompared}
                        className={`w-10 h-10 rounded-xl backdrop-blur-md flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                          isCompared
                            ? 'bg-[#E8A34F] text-[#0B2B2B]'
                            : 'bg-[#0B2B2B]/55 text-[#FFFDF8] hover:bg-[#0B2B2B]/80'
                        }`}
                      >
                        <Scale className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(property.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${property.title} from saved homes`
                            : `Save ${property.title} to favorites`
                        }
                        aria-pressed={isSaved}
                        className={`w-10 h-10 rounded-xl backdrop-blur-md flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                          isSaved
                            ? 'bg-[#C8643C] text-[#FFFDF8]'
                            : 'bg-[#0B2B2B]/55 text-[#FFFDF8] hover:bg-[#0B2B2B]/80'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Bottom Scrim Price & Location */}
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2 text-[#FFFDF8] pointer-events-none">
                      <p className="text-[13px] font-medium text-[#F3EBDD]/90 truncate">
                        {property.neighborhood} · {property.city}
                      </p>
                      <p className="font-display text-2xl font-semibold tabular-nums whitespace-nowrap">
                        {formatPropertyPrice(property.price, property.mode, currency, market, {
                          compact: property.price >= 1_000_000,
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[12px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0]">
                        {property.category}
                        <span aria-hidden="true"> · </span>
                        {property.architect}
                        <span aria-hidden="true"> · </span>
                        {property.yearBuilt}
                      </p>

                      <Link href={`/properties/${property.id}`}>
                        <h3 className="mt-2 font-display text-[22px] leading-snug font-medium text-[#0B2B2B] dark:text-[#FFFDF8] hover:text-[#C8643C] dark:hover:text-[#E8A34F] transition-colors">
                          {property.title}
                        </h3>
                      </Link>

                      <p className="mt-2 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed line-clamp-2">
                        {property.subtitle}
                      </p>

                      {monthlyEmi !== null && (
                        <p className="mt-3 text-[12px] font-medium text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
                          Monthly payment from{' '}
                          {formatUsdPrice(monthlyEmi, currency, {
                            compact: true,
                            locale: market.locale,
                          })}
                          /month
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center justify-between gap-3">
                      <p className="text-[13px] text-[#1B1B1B]/80 dark:text-[#F3EBDD]/85 tabular-nums">
                        {property.bedrooms > 0
                          ? `${property.bedrooms} Beds · ${property.bathrooms} Baths · `
                          : ''}
                        {formatArea(property.sqft, areaUnit, market.locale)}
                      </p>

                      <Link
                        href={`/properties/${property.id}`}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
