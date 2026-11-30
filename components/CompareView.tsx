'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Minus,
  Plus,
  Scale,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Property } from '@/lib/types';
import { ALL_AMENITIES } from '@/lib/listingFilter';
import { calculateDefaultPropertyEmi } from '@/lib/mortgage';
import { formatArea, formatPropertyPrice, formatUsdPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';

interface CompareViewProps {
  properties: Property[];
}

export default function CompareView({ properties }: CompareViewProps) {
  const {
    currency,
    market,
    areaUnit,
    compareIds,
    toggleCompare,
    removeCompare,
    clearCompare,
  } = usePortalStore();

  const [highlightDiffs, setHighlightDiffs] = useState(false);

  const selected = useMemo(
    () =>
      compareIds
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is Property => Boolean(p)),
    [compareIds, properties]
  );

  const availableToAdd = useMemo(
    () => properties.filter((p) => !compareIds.includes(p.id)),
    [properties, compareIds]
  );

  const handleLoadSample = () => {
    clearCompare();
    ['prop-cliffside-malibu', 'prop-skyline-penthouse', 'prop-travertine-villa'].forEach(
      (id) => toggleCompare(id)
    );
  };

  const rows: Array<{
    label: string;
    getValue: (p: Property) => string;
  }> = [
    {
      label: 'Asking Price',
      getValue: (p) =>
        formatPropertyPrice(p.price, p.mode, currency, market, {
          compact: p.price >= 1_000_000,
        }),
    },
    {
      label: 'Est. Monthly Payment (20% down)',
      getValue: (p) =>
        p.mode === 'buy'
          ? `${formatUsdPrice(
              calculateDefaultPropertyEmi(
                p.price,
                20,
                market.mortgage.defaultRate,
                market.mortgage.defaultTenureYears
              ),
              currency,
              { compact: true, locale: market.locale }
            )}/mo`
          : 'Lease',
    },
    {
      label: `Price / ${areaUnit === 'sqm' ? 'm²' : 'Sq Ft'}`,
      getValue: (p) =>
        formatUsdPrice(
          areaUnit === 'sqm'
            ? p.price / Math.max(1, p.sqft * 0.092903)
            : p.price / Math.max(1, p.sqft),
          currency,
          { locale: market.locale }
        ),
    },
    {
      label: 'Location',
      getValue: (p) => `${p.neighborhood}, ${p.city}`,
    },
    {
      label: 'Regional Metadata',
      getValue: (p) => {
        const md = p.marketDetails;
        if (md?.mlsNumber) return `MLS ${md.mlsNumber}`;
        if (md?.tenure) return `${md.tenure}${md.epcRating ? ` · EPC ${md.epcRating}` : ''}`;
        if (md?.energyLabel) return `EU Energy ${md.energyLabel}`;
        if (md?.auctionDate) return `Auction ${md.auctionDate}`;
        return md?.marketId ?? 'Global';
      },
    },
    {
      label: 'Category & Mode',
      getValue: (p) => `${p.category} (${p.mode === 'buy' ? 'For Sale' : 'For Rent'})`,
    },
    {
      label: 'Bedrooms',
      getValue: (p) => (p.bedrooms > 0 ? `${p.bedrooms} Beds` : 'N/A'),
    },
    {
      label: 'Bathrooms',
      getValue: (p) => (p.bathrooms > 0 ? `${p.bathrooms} Baths` : 'N/A'),
    },
    {
      label: 'Living Area',
      getValue: (p) => formatArea(p.sqft, areaUnit, market.locale),
    },
    {
      label: 'Parking',
      getValue: (p) => (p.parking > 0 ? `${p.parking} Bays` : 'On-Site'),
    },
    {
      label: 'Furnishing',
      getValue: (p) => p.furnishing,
    },
    {
      label: 'Possession Status',
      getValue: (p) => p.possessionStatus,
    },
    {
      label: 'Year Built',
      getValue: (p) => String(p.yearBuilt),
    },
    {
      label: 'Architect',
      getValue: (p) => p.architect,
    },
    {
      label: 'Posted By',
      getValue: (p) => p.postedBy,
    },
    {
      label: 'Verified Provenance',
      getValue: (p) => (p.verified ? 'Verified' : 'Standard'),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
                Side-by-Side Dossier · Up to 4 Residences
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                Compare Properties
              </h1>
              <p className="mt-2 text-sm text-[#6B6B6B] dark:text-[#A9BBB4]">
                Evaluate pricing, monthly mortgage estimates, regional disclosures, architectural specs, and amenities side by side.
              </p>
            </div>

            {selected.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] cursor-pointer px-3.5 h-10 rounded-xl border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 bg-[#FFFDF8] dark:bg-[#123C3A]">
                  <input
                    type="checkbox"
                    checked={highlightDiffs}
                    onChange={(e) => setHighlightDiffs(e.target.checked)}
                    className="accent-[#C8643C] w-4 h-4 cursor-pointer"
                  />
                  <span>Highlight Differences</span>
                </label>

                {selected.length < 4 && (
                  <select
                    aria-label="Add another property to compare"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        toggleCompare(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="h-10 px-3.5 rounded-xl bg-[#0B2B2B] dark:bg-[#C8643C] text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                  >
                    <option value="">+ Add Property ({selected.length}/4)</option>
                    {availableToAdd.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-[#FFFDF8] text-[#1B1B1B]"
                      >
                        {p.title} ({p.city})
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={clearCompare}
                  className="h-10 px-3.5 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              </div>
            )}
          </div>

          {selected.length === 0 ? (
            <div className="card-surface rounded-2xl p-10 sm:p-14 text-center space-y-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0B2B2B]/8 dark:bg-[#FFFDF8]/10 flex items-center justify-center">
                <Scale className="w-6 h-6 text-[#C8643C] dark:text-[#E8A34F]" />
              </div>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  No residences selected for comparison yet
                </h2>
                <p className="mt-2 text-sm text-[#6B6B6B] dark:text-[#A9BBB4] max-w-lg mx-auto">
                  Tap the Compare icon on any Buy or Rent listing card—or load a curated 3-property sample comparison below.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="h-11 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Load Sample 3-Residence Comparison</span>
                </button>
                <Link
                  href="/buy"
                  className="h-11 px-6 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <span>Browse Buy Listings</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Quick Picker Grid */}
              <div className="pt-6 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-4">
                  Or Pick Directly
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {properties.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="p-3.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 hover:border-[#C8643C] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] truncate">
                          {p.title}
                        </p>
                        <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                          {p.city} · {formatUsdPrice(p.price, currency, { compact: true })}
                        </p>
                      </div>
                      <Plus className="w-4 h-4 text-[#C8643C] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card-surface rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[720px]">
                  <thead>
                    <tr className="border-b border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
                      <th className="w-56 p-5 align-bottom text-xs font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/70">
                        Attribute ({selected.length}/4)
                      </th>
                      {selected.map((prop) => (
                        <th key={prop.id} className="p-4 align-top min-w-[220px]">
                          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#123C3A] mb-3">
                            <Image
                              src={prop.image}
                              alt={prop.title}
                              fill
                              sizes="260px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeCompare(prop.id)}
                              aria-label={`Remove ${prop.title} from comparison`}
                              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-[#0B2B2B]/80 hover:bg-[#C8643C] text-[#FFFDF8] flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <Link
                            href={`/properties/${prop.id}`}
                            className="font-display text-lg font-medium text-[#0B2B2B] dark:text-[#FFFDF8] hover:text-[#C8643C] dark:hover:text-[#E8A34F] block leading-snug"
                          >
                            {prop.title}
                          </Link>
                          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1 font-normal">
                            {prop.neighborhood} · {prop.city}
                          </p>
                          <Link
                            href={`/properties/${prop.id}`}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline"
                          >
                            <span>Full Dossier</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10 text-sm">
                    {rows.map((row) => {
                      const values = selected.map((p) => row.getValue(p));
                      const allEqual = values.every((v) => v === values[0]);
                      const diffClass =
                        highlightDiffs && !allEqual
                          ? 'bg-[#E8A34F]/12 dark:bg-[#E8A34F]/10'
                          : '';
                      return (
                        <tr key={row.label} className={diffClass}>
                          <th className="p-4 text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] bg-[#F3EBDD]/35 dark:bg-[#0B2B2B]/45">
                            {row.label}
                          </th>
                          {selected.map((prop, idx) => (
                            <td
                              key={prop.id}
                              className="p-4 font-medium text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums"
                            >
                              {row.label === 'Verified Provenance' &&
                              prop.verified ? (
                                <span className="inline-flex items-center gap-1 text-[#C8643C] dark:text-[#E8A34F] font-semibold">
                                  <BadgeCheck className="w-4 h-4" />
                                  Verified
                                </span>
                              ) : (
                                values[idx]
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}

                    {/* Amenities Comparison Matrix */}
                    <tr className="bg-[#0B2B2B] text-[#FFFDF8]">
                      <th
                        colSpan={selected.length + 1}
                        className="px-4 py-3 text-xs uppercase tracking-[0.18em] font-semibold text-[#E8A34F]"
                      >
                        Amenities &amp; Systems Matrix
                      </th>
                    </tr>
                    {ALL_AMENITIES.map((amenity) => {
                      const flags = selected.map((p) =>
                        p.amenities.includes(amenity)
                      );
                      const allSame = flags.every((f) => f === flags[0]);
                      return (
                        <tr
                          key={amenity}
                          className={
                            highlightDiffs && !allSame
                              ? 'bg-[#E8A34F]/12 dark:bg-[#E8A34F]/10'
                              : ''
                          }
                        >
                          <th className="p-3.5 text-xs font-medium text-[#6B6B6B] dark:text-[#9DB4A0] bg-[#F3EBDD]/35 dark:bg-[#0B2B2B]/45">
                            {amenity}
                          </th>
                          {selected.map((prop, idx) => (
                            <td key={prop.id} className="p-3.5">
                              {flags[idx] ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2B2B] dark:text-[#9DB4A0]">
                                  <Check className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
                                  Included
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs text-[#6B6B6B]/60 dark:text-[#9DB4A0]/50">
                                  <Minus className="w-4 h-4" />
                                  —
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
