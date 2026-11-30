'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { CategoryMeta, CityMeta, PropertyCategory } from '@/lib/types';

interface BrowseSectionProps {
  categories: CategoryMeta[];
  cities: CityMeta[];
  categoryCounts: Record<PropertyCategory, number>;
  cityCounts: Record<string, number>;
  activeCategory: PropertyCategory | 'All';
  activeLocation: string;
  onSelectCategory: (category: PropertyCategory) => void;
  onSelectCity: (city: string) => void;
}

export default function BrowseSection({
  categories,
  cities,
  categoryCounts,
  cityCounts,
  activeCategory,
  activeLocation,
  onSelectCategory,
  onSelectCity,
}: BrowseSectionProps) {
  return (
    <section
      id="neighborhoods"
      className="py-20 sm:py-24 bg-[#EAE0CE]/55 dark:bg-[#0F3332]/75 border-y border-[#0B2B2B]/8 dark:border-[#F3EBDD]/10 scroll-mt-20"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-20">
        {/* Part 1: Browse by Architectural Category */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
                Architectural Typologies
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                Browse by Category
              </h2>
            </div>
            <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md">
              Select any typology to filter the portfolio above and inspect available residences.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {categories.map((cat) => {
              const isSelected = activeCategory === cat.type;
              const count = categoryCounts[cat.type] ?? 0;
              return (
                <button
                  key={cat.type}
                  type="button"
                  onClick={() => onSelectCategory(cat.type)}
                  className={`group text-left rounded-2xl overflow-hidden flex flex-col transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8643C] cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#174946] ring-2 ring-[#C8643C] shadow-lg'
                      : 'card-surface hover:-translate-y-1'
                  }`}
                >
                  <div className="relative h-36 w-full overflow-hidden bg-[#123C3A]">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 260px"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/65 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3.5 text-[12px] font-medium text-[#FFFDF8] tabular-nums">
                      {count} {count === 1 ? 'Listing' : 'Listings'} · {cat.startingLabel}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`font-display text-lg font-medium ${
                            isSelected
                              ? 'text-[#FFFDF8]'
                              : 'text-[#0B2B2B] dark:text-[#FFFDF8]'
                          }`}
                        >
                          {cat.type}
                        </h3>
                        <ArrowUpRight
                          className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isSelected
                              ? 'text-[#E8A34F]'
                              : 'text-[#C8643C] dark:text-[#E8A34F]'
                          }`}
                        />
                      </div>
                      <p
                        className={`mt-1.5 text-[13px] leading-relaxed ${
                          isSelected
                            ? 'text-[#F3EBDD]/80'
                            : 'text-[#6B6B6B] dark:text-[#A9BBB4]'
                        }`}
                      >
                        {cat.tagline}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Part 2: Browse by Premier City */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[13px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F] mb-2.5">
                Signature Enclaves
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                Browse by City
              </h2>
            </div>
            <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md">
              Deep neighborhood representation across six flagship coastal, alpine, and metropolitan corridors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cities.map((city) => {
              const isSelected =
                activeLocation.trim().toLowerCase() === city.name.toLowerCase();
              const count = cityCounts[city.name] ?? 0;
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => onSelectCity(city.name)}
                  className={`group relative text-left rounded-2xl overflow-hidden h-[270px] flex flex-col justify-end p-6 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A34F] cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#C8643C]' : ''
                  }`}
                >
                  <Image
                    src={city.image}
                    alt={`${city.name} luxury real estate in ${city.region}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(11, 43, 43, 0.92) 0%, rgba(18, 60, 58, 0.45) 55%, rgba(11, 43, 43, 0.12) 100%)',
                    }}
                  />

                  <div className="relative z-10">
                    <p className="text-[12px] font-medium text-[#E8A34F] tabular-nums">
                      {city.region} · {count} Active · Avg {city.avgPerSqft}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-medium text-[#FFFDF8]">
                        {city.name}
                      </h3>
                      <span className="w-9 h-9 rounded-xl bg-[#FFFDF8]/14 group-hover:bg-[#C8643C] text-[#FFFDF8] flex items-center justify-center transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] text-[#F3EBDD]/85 leading-relaxed line-clamp-2">
                      {city.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
