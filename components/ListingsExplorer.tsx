'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Gavel,
  Globe,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CouncilTaxBand,
  EpcRating,
  EuEnergyLabel,
  FurnishingStatus,
  ListingFilters,
  ListingMode,
  MapBounds,
  PossessionStatus,
  PostedByType,
  Property,
  PropertyCategory,
  SavedSearch,
  SortOption,
  UkTenure,
} from '@/lib/types';
import {
  ALL_AMENITIES,
  ALL_PROPERTY_CATEGORIES,
  AREA_BOUNDS,
  PRICE_BOUNDS,
  countActiveFilters,
  createDefaultListingFilters,
  filterListings,
  paginateItems,
  sortListings,
} from '@/lib/listingFilter';
import { calculateDefaultPropertyEmi } from '@/lib/mortgage';
import {
  formatArea,
  formatPropertyPrice,
  formatUsdPrice,
} from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';
import ListingsMapView from './ListingsMapView';

interface ListingsExplorerProps {
  mode: ListingMode;
  properties: Property[];
}

type ViewMode = 'grid' | 'list' | 'map';

const PAGE_SIZE = 6;

const FURNISHING_OPTIONS: Array<FurnishingStatus | 'All'> = [
  'All',
  'Furnished',
  'Semi-Furnished',
  'Unfurnished',
];

const POSSESSION_OPTIONS: Array<PossessionStatus | 'All'> = [
  'All',
  'Ready to Move',
  'Under Construction',
  'New Launch',
];

const POSTED_BY_OPTIONS: Array<PostedByType | 'All'> = [
  'All',
  'Verified Advisor',
  'Developer',
  'Owner',
];

const UK_TENURE_OPTIONS: Array<UkTenure | 'All'> = [
  'All',
  'Freehold',
  'Leasehold',
  'Share of Freehold',
];

const EPC_OPTIONS: Array<EpcRating | 'All'> = ['All', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];

const COUNCIL_TAX_OPTIONS: Array<CouncilTaxBand | 'All'> = [
  'All',
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
];

const EU_ENERGY_OPTIONS: Array<EuEnergyLabel | 'All'> = [
  'All',
  'A++',
  'A+',
  'A',
  'B',
  'C',
  'D',
];

const PAYMENT_CEILING_PRESETS_USD = [10_000, 20_000, 35_000, 60_000, 90_000];

export default function ListingsExplorer({
  mode,
  properties,
}: ListingsExplorerProps) {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const {
    marketId,
    market,
    currency,
    areaUnit,
    branding,
    savedIds,
    toggleSave,
    compareIds,
    toggleCompare,
    savedSearches,
    addSavedSearch,
    deleteSavedSearch,
  } = usePortalStore();

  const [filters, setFilters] = useState<ListingFilters>(() => {
    const base = createDefaultListingFilters(mode);
    const loc = searchParams.get('location');
    const type = searchParams.get('type') as PropertyCategory | null;
    const beds = Number(searchParams.get('beds') || 0);
    const maxPrice = Number(searchParams.get('maxPrice') || 0);
    const maxPayment = Number(
      searchParams.get('maxPayment') || searchParams.get('maxEmi') || 0
    );

    if (loc) base.location = loc;
    if (type && ALL_PROPERTY_CATEGORIES.includes(type)) base.types = [type];
    if (Number.isFinite(beds) && beds > 0) base.minBedrooms = beds;
    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      base.priceMax = Math.min(PRICE_BOUNDS[mode].max, maxPrice);
    }
    if (mode === 'buy' && Number.isFinite(maxPayment) && maxPayment > 0) {
      base.maxMonthlyEmiUsd = maxPayment;
    }
    return base;
  });

  const [sort, setSort] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [savePromptOpen, setSavePromptOpen] = useState(false);
  const [saveSearchName, setSaveSearchName] = useState('');
  const [saveConfirmation, setSaveConfirmation] = useState<string | null>(null);

  const priceBounds = PRICE_BOUNDS[mode];

  // Always inject live activeMarketId into filter evaluation
  const effectiveFilters = useMemo<ListingFilters>(
    () => ({
      ...filters,
      activeMarketId: marketId,
    }),
    [filters, marketId]
  );

  const updateFilters = (updater: (prev: ListingFilters) => ListingFilters) => {
    setFilters((prev) => updater(prev));
    setPage(1);
  };

  const toggleCategory = (cat: PropertyCategory) => {
    updateFilters((prev) => ({
      ...prev,
      types: prev.types.includes(cat)
        ? prev.types.filter((c) => c !== cat)
        : [...prev.types, cat],
    }));
  };

  const toggleAmenity = (amenity: string) => {
    updateFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleClearAll = () => {
    setFilters(createDefaultListingFilters(mode));
    setPage(1);
  };

  const handleSaveSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      saveSearchName.trim() ||
      `${mode === 'buy' ? 'Buy' : 'Rent'}${filters.location ? ` · ${filters.location}` : ''}${filters.types.length ? ` · ${filters.types.join(', ')}` : ' Search'}`;
    const { mapBounds: _ignored, ...serializableFilters } = effectiveFilters;
    const entry: SavedSearch = {
      id: `search-${Date.now()}`,
      name: label,
      createdAt: new Date().toISOString(),
      filters: serializableFilters,
      sort,
    };
    addSavedSearch(entry);
    setSaveSearchName('');
    setSavePromptOpen(false);
    setSaveConfirmation(`Saved "${label}"`);
    window.setTimeout(() => setSaveConfirmation(null), 3200);
  };

  const applySavedSearch = (saved: SavedSearch) => {
    setFilters({ ...saved.filters, mode, mapBounds: null });
    setSort(saved.sort);
    setPage(1);
  };

  const filtered = useMemo(
    () => sortListings(filterListings(properties, effectiveFilters), sort),
    [properties, effectiveFilters, sort]
  );

  const paginated = useMemo(
    () => paginateItems(filtered, page, PAGE_SIZE),
    [filtered, page]
  );

  const activeCount = useMemo(
    () => countActiveFilters(effectiveFilters),
    [effectiveFilters]
  );

  const modeSavedSearches = useMemo(
    () => savedSearches.filter((s) => s.filters.mode === mode),
    [savedSearches, mode]
  );

  const isEuMarket = market.listingFilterSchema === 'EU';
  const isUsOrCa = marketId === 'US' || marketId === 'CA';

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Market Portfolio Scope */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
          Portfolio Market Scope
        </p>
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
          <button
            type="button"
            onClick={() =>
              updateFilters((prev) => ({ ...prev, marketScope: 'all' }))
            }
            className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              filters.marketScope === 'all'
                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                : 'text-[#6B6B6B] dark:text-[#A9BBB4]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Global</span>
          </button>
          <button
            type="button"
            onClick={() =>
              updateFilters((prev) => ({ ...prev, marketScope: 'active' }))
            }
            className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer truncate px-1.5 ${
              filters.marketScope === 'active'
                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                : 'text-[#6B6B6B] dark:text-[#A9BBB4]'
            }`}
          >
            <span>{market.flag}</span>
            <span className="truncate">{market.shortName}</span>
          </button>
        </div>
      </div>

      {/* Buy / Rent Switcher */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2.5">
          Transaction Mode
        </p>
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
          <Link
            href="/buy"
            className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors ${
              mode === 'buy'
                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                : 'text-[#6B6B6B] dark:text-[#A9BBB4] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]'
            }`}
          >
            {t('nav.buy')}
          </Link>
          <Link
            href="/rent"
            className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors ${
              mode === 'rent'
                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                : 'text-[#6B6B6B] dark:text-[#A9BBB4] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]'
            }`}
          >
            {t('nav.rent')}
          </Link>
        </div>
      </div>

      {/* City / Locality */}
      <div>
        <label
          htmlFor="filter-location"
          className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2"
        >
          City or Locality
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B6B6B] dark:text-[#9DB4A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="filter-location"
            type="text"
            value={filters.location}
            onChange={(e) =>
              updateFilters((prev) => ({ ...prev, location: e.target.value }))
            }
            placeholder={`${market.featuredCities.slice(0, 3).join(', ')}...`}
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-sm text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
          />
        </div>
      </div>

      {/* Market-Specific Filter Panel (US, CA, UK, AU, EU) */}
      <div className="p-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14 space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#C8643C] dark:text-[#E8A34F]">
          {market.flag} {market.name} Filters
        </p>

        {/* US & CA: MLS #, Max HOA / Condo Fee, Open House Only */}
        {isUsOrCa && (
          <div className="space-y-2.5">
            <div>
              <label
                htmlFor="filter-mls"
                className="block text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
              >
                MLS Number
              </label>
              <input
                id="filter-mls"
                type="text"
                value={filters.mlsQuery ?? ''}
                onChange={(e) =>
                  updateFilters((prev) => ({ ...prev, mlsQuery: e.target.value }))
                }
                placeholder={marketId === 'CA' ? 'e.g. C9482110' : 'e.g. CA-24-88912'}
                className="w-full h-9 px-3 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="filter-hoa"
                className="block text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
              >
                Max {market.terminology.hoaLabel}
              </label>
              <select
                id="filter-hoa"
                value={filters.maxHoaMonthlyUsd ?? ''}
                onChange={(e) =>
                  updateFilters((prev) => ({
                    ...prev,
                    maxHoaMonthlyUsd: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs"
              >
                <option value="">Any {market.terminology.hoaLabel}</option>
                {[500, 1000, 2000, 3500].map((v) => (
                  <option key={v} value={v}>
                    Under {formatUsdPrice(v, currency)}/mo
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center justify-between text-xs cursor-pointer pt-1">
              <span className="font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                {market.terminology.openHouse} Scheduled
              </span>
              <input
                type="checkbox"
                checked={Boolean(filters.openHouseOnly)}
                onChange={(e) =>
                  updateFilters((prev) => ({
                    ...prev,
                    openHouseOnly: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#C8643C] cursor-pointer"
              />
            </label>
          </div>
        )}

        {/* UK: Tenure, EPC Rating, Council Tax Band, Chain-Free, New Build, Shared Ownership */}
        {marketId === 'UK' && (
          <div className="space-y-2.5">
            <div>
              <label
                htmlFor="filter-tenure"
                className="block text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
              >
                Tenure
              </label>
              <select
                id="filter-tenure"
                value={filters.tenure ?? 'All'}
                onChange={(e) =>
                  updateFilters((prev) => ({
                    ...prev,
                    tenure: e.target.value as UkTenure | 'All',
                  }))
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs"
              >
                {UK_TENURE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="filter-epc"
                  className="block text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                >
                  Min EPC
                </label>
                <select
                  id="filter-epc"
                  value={filters.minEpcRating ?? 'All'}
                  onChange={(e) =>
                    updateFilters((prev) => ({
                      ...prev,
                      minEpcRating: e.target.value as EpcRating | 'All',
                    }))
                  }
                  className="w-full h-9 px-2 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs"
                >
                  {EPC_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'Any' : `EPC ${opt}+`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="filter-council-tax"
                  className="block text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                >
                  Council Tax
                </label>
                <select
                  id="filter-council-tax"
                  value={filters.councilTaxBand ?? 'All'}
                  onChange={(e) =>
                    updateFilters((prev) => ({
                      ...prev,
                      councilTaxBand: e.target.value as CouncilTaxBand | 'All',
                    }))
                  }
                  className="w-full h-9 px-2 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs"
                >
                  {COUNCIL_TAX_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'Any Band' : `Band ${opt}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              {(
                [
                  { key: 'chainFreeOnly', label: 'Chain-Free Only' },
                  { key: 'newBuildOnly', label: 'New Build' },
                  { key: 'sharedOwnershipOnly', label: 'Shared Ownership' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between text-xs cursor-pointer"
                >
                  <span className="text-[#0B2B2B] dark:text-[#FFFDF8]">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(filters[item.key])}
                    onChange={(e) =>
                      updateFilters((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* AU: Auction Only, Include Sold Data, Open Home */}
        {marketId === 'AU' && (
          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="text-[#0B2B2B] dark:text-[#FFFDF8]">Auction Listings Only</span>
              <input
                type="checkbox"
                checked={Boolean(filters.auctionOnly)}
                onChange={(e) =>
                  updateFilters((prev) => ({ ...prev, auctionOnly: e.target.checked }))
                }
                className="w-4 h-4 accent-[#C8643C] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="text-[#0B2B2B] dark:text-[#FFFDF8]">Include Recent Sold Data</span>
              <input
                type="checkbox"
                checked={Boolean(filters.includeSold)}
                onChange={(e) =>
                  updateFilters((prev) => ({ ...prev, includeSold: e.target.checked }))
                }
                className="w-4 h-4 accent-[#C8643C] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="text-[#0B2B2B] dark:text-[#FFFDF8]">Open Home Scheduled</span>
              <input
                type="checkbox"
                checked={Boolean(filters.openHouseOnly)}
                onChange={(e) =>
                  updateFilters((prev) => ({ ...prev, openHouseOnly: e.target.checked }))
                }
                className="w-4 h-4 accent-[#C8643C] cursor-pointer"
              />
            </label>
          </div>
        )}

        {/* EU: Energy Label */}
        {isEuMarket && (
          <div className="space-y-2.5">
            <div>
              <label
                htmlFor="filter-eu-energy"
                className="block text-[11px] font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
              >
                Minimum Energy Label
              </label>
              <select
                id="filter-eu-energy"
                value={filters.minEnergyLabel ?? 'All'}
                onChange={(e) =>
                  updateFilters((prev) => ({
                    ...prev,
                    minEnergyLabel: e.target.value as EuEnergyLabel | 'All',
                  }))
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs"
              >
                {EU_ENERGY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'Any Energy Class' : `Class ${opt} or better`}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="text-[#0B2B2B] dark:text-[#FFFDF8]">
                {market.terminology.openHouse} Scheduled
              </span>
              <input
                type="checkbox"
                checked={Boolean(filters.openHouseOnly)}
                onChange={(e) =>
                  updateFilters((prev) => ({ ...prev, openHouseOnly: e.target.checked }))
                }
                className="w-4 h-4 accent-[#C8643C] cursor-pointer"
              />
            </label>
          </div>
        )}
      </div>

      {/* Property Types */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2.5">
          Property Type
        </p>
        <div className="grid grid-cols-2 gap-2">
          {ALL_PROPERTY_CATEGORIES.map((cat) => {
            const checked = filters.types.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                aria-pressed={checked}
                className={`h-9 px-3 rounded-xl text-xs font-medium border text-left flex items-center justify-between transition-colors cursor-pointer ${
                  checked
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                    : 'bg-transparent text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                }`}
              >
                <span>{cat}</span>
                {checked && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0]">
            {mode === 'buy'
              ? 'Price Ceiling'
              : market.rentPeriod === 'week'
                ? 'Max Weekly Rent'
                : 'Max Monthly Rent'}
          </span>
          <span className="font-semibold text-[#0B2B2B] dark:text-[#E8A34F] tabular-nums">
            {filters.priceMax >= priceBounds.max
              ? 'Any'
              : formatPropertyPrice(filters.priceMax, mode, currency, market, {
                  compact: true,
                })}
          </span>
        </div>
        <input
          type="range"
          aria-label="Maximum price filter"
          min={priceBounds.step}
          max={priceBounds.max}
          step={priceBounds.step}
          value={filters.priceMax}
          onChange={(e) =>
            updateFilters((prev) => ({
              ...prev,
              priceMax: Number(e.target.value),
            }))
          }
          className="vespera-range"
        />
        <div className="flex justify-between text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-1 tabular-nums">
          <span>
            {formatPropertyPrice(priceBounds.step, mode, currency, market, {
              compact: true,
            })}
          </span>
          <span>
            {formatPropertyPrice(priceBounds.max, mode, currency, market, {
              compact: true,
            })}
            +
          </span>
        </div>
      </div>

      {/* Monthly Payment Under Filter (Buy Mode) */}
      {mode === 'buy' && (
        <div className="p-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#C8643C] dark:text-[#E8A34F]">
              Monthly Payment Under
            </span>
            {filters.maxMonthlyEmiUsd !== null && (
              <button
                type="button"
                onClick={() =>
                  updateFilters((prev) => ({ ...prev, maxMonthlyEmiUsd: null }))
                }
                className="text-[11px] font-medium underline text-[#6B6B6B] dark:text-[#9DB4A0] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PAYMENT_CEILING_PRESETS_USD.map((paymentUsd) => {
              const active = filters.maxMonthlyEmiUsd === paymentUsd;
              return (
                <button
                  key={paymentUsd}
                  type="button"
                  onClick={() =>
                    updateFilters((prev) => ({
                      ...prev,
                      maxMonthlyEmiUsd: active ? null : paymentUsd,
                    }))
                  }
                  className={`px-2.5 h-8 rounded-lg text-[11px] font-semibold tabular-nums border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C8643C] text-[#FFFDF8] border-[#C8643C]'
                      : 'bg-[#FFFDF8] dark:bg-[#123C3A] text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 hover:border-[#C8643C]'
                  }`}
                >
                  &le;{' '}
                  {formatUsdPrice(paymentUsd, currency, {
                    compact: true,
                    locale: market.locale,
                  })}
                  /mo
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
            Est. 20% {market.terminology.downPaymentLabel.toLowerCase()} ·{' '}
            {market.mortgage.defaultRate}% · {market.mortgage.defaultTenureYears} yrs
          </p>
        </div>
      )}

      {/* Bedrooms & Bathrooms */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
            Bedrooms
          </p>
          <select
            aria-label="Minimum bedrooms"
            value={filters.minBedrooms}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                minBedrooms: Number(e.target.value),
              }))
            }
            className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
          >
            <option value={0}>Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}+ Beds
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
            Bathrooms
          </p>
          <select
            aria-label="Minimum bathrooms"
            value={filters.minBathrooms}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                minBathrooms: Number(e.target.value),
              }))
            }
            className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
          >
            <option value={0}>Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}+ Baths
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Minimum Area */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0]">
            Minimum Area
          </span>
          <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
            {filters.areaMin === 0
              ? 'Any'
              : `${formatArea(filters.areaMin, areaUnit, market.locale)}+`}
          </span>
        </div>
        <input
          type="range"
          aria-label="Minimum living area"
          min={AREA_BOUNDS.min}
          max={6000}
          step={AREA_BOUNDS.step}
          value={filters.areaMin}
          onChange={(e) =>
            updateFilters((prev) => ({
              ...prev,
              areaMin: Number(e.target.value),
            }))
          }
          className="vespera-range"
        />
      </div>

      {/* Furnishing & Parking */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
            Furnishing
          </p>
          <select
            aria-label="Furnishing status"
            value={filters.furnishing}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                furnishing: e.target.value as FurnishingStatus | 'All',
              }))
            }
            className="w-full h-10 px-2.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
          >
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
            Parking
          </p>
          <select
            aria-label="Minimum parking bays"
            value={filters.minParking}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                minParking: Number(e.target.value),
              }))
            }
            className="w-full h-10 px-2.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
          >
            <option value={0}>Any</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}+ Bays
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Possession & Posted By */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
            Status
          </p>
          <select
            aria-label="Possession status"
            value={filters.possessionStatus}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                possessionStatus: e.target.value as PossessionStatus | 'All',
              }))
            }
            className="w-full h-10 px-2.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
          >
            {POSSESSION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
            Posted By
          </p>
          <select
            aria-label="Posted by"
            value={filters.postedBy}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                postedBy: e.target.value as PostedByType | 'All',
              }))
            }
            className="w-full h-10 px-2.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 text-xs font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
          >
            {POSTED_BY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Amenities */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2.5">
          Amenities
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_AMENITIES.map((amenity) => {
            const active = filters.amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                aria-pressed={active}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                    : 'bg-transparent text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                }`}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      {/* Verified Only Switch */}
      <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 cursor-pointer">
        <span className="flex items-center gap-2 text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
          <BadgeCheck className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
          <span>{branding.agencyName} Verified Only</span>
        </span>
        <input
          type="checkbox"
          checked={filters.verifiedOnly}
          onChange={(e) =>
            updateFilters((prev) => ({
              ...prev,
              verifiedOnly: e.target.checked,
            }))
          }
          className="w-4 h-4 accent-[#C8643C] rounded cursor-pointer"
        />
      </label>

      {/* Save Search & Clear All */}
      <div className="pt-2 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 space-y-2.5">
        {savePromptOpen ? (
          <form onSubmit={handleSaveSearch} className="space-y-2">
            <input
              type="text"
              value={saveSearchName}
              onChange={(e) => setSaveSearchName(e.target.value)}
              placeholder="Name this search (e.g. Belgravia Freehold)"
              className="w-full h-9 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 text-xs text-[#1B1B1B] dark:text-[#FFFDF8]"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 h-9 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
              >
                Save Search
              </button>
              <button
                type="button"
                onClick={() => setSavePromptOpen(false)}
                className="h-9 px-3 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSavePromptOpen(true)}
              className="h-10 rounded-xl bg-[#0B2B2B] dark:bg-[#C8643C] text-[#FFFDF8] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-95"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Save Search</span>
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="h-10 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold text-[#1B1B1B] dark:text-[#FFFDF8] inline-flex items-center justify-center gap-1.5 hover:bg-[#0B2B2B]/5 dark:hover:bg-[#FFFDF8]/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        )}

        {saveConfirmation && (
          <p className="text-xs font-medium text-[#C8643C] dark:text-[#E8A34F]">
            {saveConfirmation}
          </p>
        )}

        {modeSavedSearches.length > 0 && (
          <div className="pt-2 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0]">
              Saved Searches
            </p>
            {modeSavedSearches.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/60 text-xs"
              >
                <button
                  type="button"
                  onClick={() => applySavedSearch(s)}
                  className="text-left font-medium text-[#0B2B2B] dark:text-[#FFFDF8] hover:text-[#C8643C] dark:hover:text-[#E8A34F] truncate cursor-pointer"
                >
                  {s.name}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedSearch(s.id)}
                  aria-label={`Delete saved search ${s.name}`}
                  className="text-[#6B6B6B] hover:text-[#C8643C] shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          {/* Editorial Page Header */}
          <div className="pb-8 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
                {market.flag} {market.name} ·{' '}
                {mode === 'buy' ? 'Architectural Acquisitions' : 'Private Residencies & Leases'}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                {mode === 'buy'
                  ? t('listings.buyTitle')
                  : t('listings.rentTitle')}
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#6B6B6B] dark:text-[#A9BBB4] max-w-2xl">
                Filter across typologies, market-specific property data, monthly mortgage ceilings, and interactive Google Maps clustering.
              </p>
            </div>

            {/* Sort + View Toggle + Mobile Filter Trigger */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-10 px-3.5 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 bg-[#FFFDF8] dark:bg-[#123C3A] text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] inline-flex items-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#C8643C]" />
                <span>Filters{activeCount > 0 ? ` (${activeCount})` : ''}</span>
              </button>

              <select
                aria-label="Sort listings"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortOption);
                  setPage(1);
                }}
                className="h-10 px-3.5 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 bg-[#FFFDF8] dark:bg-[#123C3A] text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="area-desc">Area: Largest First</option>
                <option value="newest">Newest Built</option>
              </select>

              <div
                role="group"
                aria-label="Listings layout mode"
                className="inline-flex items-center p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#123C3A] border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14"
              >
                {(
                  [
                    { id: 'grid', label: 'Grid', icon: LayoutGrid },
                    { id: 'list', label: 'List', icon: List },
                    { id: 'map', label: 'Map', icon: MapIcon },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    aria-pressed={viewMode === id}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      viewMode === id
                        ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                        : 'text-[#6B6B6B] dark:text-[#A9BBB4] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main 2-Column Workspace */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sticky Filter Sidebar (Desktop) */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-24 card-surface rounded-2xl p-5 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                <h2 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Refine Portfolio
                </h2>
                {activeCount > 0 && (
                  <span className="text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F]">
                    {activeCount} active
                  </span>
                )}
              </div>
              {filterSidebarContent}
            </aside>

            {/* Results Column */}
            <div className="lg:col-span-9 space-y-6">
              {/* Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="text-[#6B6B6B] dark:text-[#A9BBB4] tabular-nums">
                  Showing{' '}
                  <strong className="text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {filtered.length}
                  </strong>{' '}
                  {filtered.length === 1 ? 'residence' : 'residences'}
                  {filters.marketScope === 'active'
                    ? ` in ${market.name}`
                    : ' worldwide'}
                  {filters.location ? ` matching “${filters.location}”` : ''}
                  {filters.mapBounds ? ' within selected map bounds' : ''}
                </p>

                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear {activeCount} active filters</span>
                  </button>
                )}
              </div>

              {/* Map View vs Grid/List View */}
              {viewMode === 'map' ? (
                <ListingsMapView
                  properties={filtered}
                  activeBounds={filters.mapBounds}
                  onSearchThisArea={(bounds: MapBounds) =>
                    updateFilters((prev) => ({ ...prev, mapBounds: bounds }))
                  }
                  onClearBounds={() =>
                    updateFilters((prev) => ({ ...prev, mapBounds: null }))
                  }
                />
              ) : filtered.length === 0 ? (
                <div className="card-surface rounded-2xl p-12 text-center">
                  <h3 className="font-display text-2xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    No residences match your filter combination
                  </h3>
                  <p className="mt-2 text-sm text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md mx-auto">
                    Relax your price ceiling, monthly payment limit, or market filters—or switch to Global portfolio scope.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="mt-5 h-11 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset All Filters</span>
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                        : 'flex flex-col gap-5'
                    }
                  >
                    {paginated.items.map((property, idx) => {
                      const isSaved = savedIds.has(property.id);
                      const isCompared = compareIds.includes(property.id);
                      const defaultMonthly =
                        property.mode === 'buy'
                          ? calculateDefaultPropertyEmi(
                              property.price,
                              20,
                              market.mortgage.defaultRate,
                              market.mortgage.defaultTenureYears
                            )
                          : null;
                      const md = property.marketDetails;

                      return (
                        <article
                          key={property.id}
                          className={`group card-surface rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${
                            viewMode === 'list'
                              ? 'grid grid-cols-1 md:grid-cols-12'
                              : 'flex flex-col'
                          }`}
                        >
                          <div
                            className={`relative overflow-hidden bg-[#123C3A] ${
                              viewMode === 'list'
                                ? 'md:col-span-5 aspect-[4/3] md:aspect-auto md:min-h-[250px]'
                                : 'aspect-[4/3] w-full'
                            }`}
                          >
                            <Link
                              href={`/properties/${property.id}`}
                              className="relative block w-full h-full"
                            >
                              <Image
                                src={property.image}
                                alt={`${property.title} — ${property.neighborhood}, ${property.city}`}
                                fill
                                priority={idx < 2}
                                sizes={
                                  viewMode === 'list'
                                    ? '(max-width: 768px) 100vw, 380px'
                                    : '(max-width: 768px) 100vw, 460px'
                                }
                                referrerPolicy="no-referrer"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </Link>
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/70 via-transparent to-[#0B2B2B]/15 pointer-events-none" />

                            {/* Top-left Status Tag (Sold / Auction / Open House) */}
                            <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 pointer-events-none">
                              {md?.isSold && (
                                <span className="px-2.5 py-1 rounded-lg bg-[#C8643C] text-[#FFFDF8] text-[11px] font-bold uppercase tracking-wider">
                                  Sold
                                </span>
                              )}
                              {md?.auctionDate && !md?.isSold && (
                                <span className="px-2.5 py-1 rounded-lg bg-[#0B2B2B]/85 text-[#E8A34F] text-[11px] font-semibold inline-flex items-center gap-1 backdrop-blur-md">
                                  <Gavel className="w-3 h-3" />
                                  Auction {md.auctionDate}
                                </span>
                              )}
                              {md?.openHouses && md.openHouses.length > 0 && !md.isSold && (
                                <span className="px-2.5 py-1 rounded-lg bg-[#0B2B2B]/85 text-[#FFFDF8] text-[11px] font-semibold inline-flex items-center gap-1 backdrop-blur-md">
                                  <Calendar className="w-3 h-3 text-[#E8A34F]" />
                                  {market.terminology.openHouse}
                                </span>
                              )}
                            </div>

                            <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleCompare(property.id)}
                                aria-label={
                                  isCompared
                                    ? `Remove ${property.title} from comparison`
                                    : `Add ${property.title} to comparison`
                                }
                                aria-pressed={isCompared}
                                className={`w-9 h-9 rounded-xl backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                                  isCompared
                                    ? 'bg-[#E8A34F] text-[#0B2B2B]'
                                    : 'bg-[#0B2B2B]/55 text-[#FFFDF8] hover:bg-[#0B2B2B]/80'
                                }`}
                              >
                                <Scale className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleSave(property.id)}
                                aria-label={
                                  isSaved
                                    ? `Remove ${property.title} from wishlist`
                                    : `Save ${property.title} to wishlist`
                                }
                                aria-pressed={isSaved}
                                className={`w-9 h-9 rounded-xl backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                                  isSaved
                                    ? 'bg-[#C8643C] text-[#FFFDF8]'
                                    : 'bg-[#0B2B2B]/55 text-[#FFFDF8] hover:bg-[#0B2B2B]/80'
                                }`}
                              >
                                <Heart
                                  className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                                />
                              </button>
                            </div>

                            <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-[#FFFDF8] pointer-events-none">
                              <p className="text-xs font-medium text-[#F3EBDD]/90 truncate">
                                {property.neighborhood} · {property.city}
                              </p>
                              <p className="font-display text-xl font-semibold tabular-nums whitespace-nowrap">
                                {formatPropertyPrice(
                                  property.price,
                                  property.mode,
                                  currency,
                                  market,
                                  { compact: property.price >= 1_000_000 }
                                )}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`p-5 flex flex-col justify-between ${
                              viewMode === 'list' ? 'md:col-span-7' : 'flex-1'
                            }`}
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                                <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                                  {property.category}
                                </span>
                                {md?.mlsNumber && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[11px]">
                                      MLS {md.mlsNumber}
                                    </span>
                                  </>
                                )}
                                {md?.tenure && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{md.tenure}</span>
                                  </>
                                )}
                                {md?.epcRating && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>EPC {md.epcRating}</span>
                                  </>
                                )}
                                {md?.energyLabel && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>Energy {md.energyLabel}</span>
                                  </>
                                )}
                                {property.verified && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 text-[#C8643C] dark:text-[#E8A34F] font-semibold">
                                      <BadgeCheck className="w-3.5 h-3.5" />
                                      Verified
                                    </span>
                                  </>
                                )}
                              </div>

                              <Link href={`/properties/${property.id}`}>
                                <h3 className="mt-2 font-display text-xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] hover:text-[#C8643C] dark:hover:text-[#E8A34F] transition-colors">
                                  {property.title}
                                </h3>
                              </Link>

                              <p className="mt-1.5 text-sm text-[#6B6B6B] dark:text-[#A9BBB4] line-clamp-2">
                                {property.subtitle}
                              </p>

                              {defaultMonthly !== null && (
                                <p className="mt-2.5 text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
                                  {t('listings.monthlyPaymentFrom')}{' '}
                                  {formatUsdPrice(defaultMonthly, currency, {
                                    compact: true,
                                    locale: market.locale,
                                  })}
                                  /month
                                </p>
                              )}
                            </div>

                            <div className="mt-4 pt-3.5 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center justify-between gap-3">
                              <p className="text-xs text-[#1B1B1B]/80 dark:text-[#F3EBDD]/85 tabular-nums">
                                {property.bedrooms > 0
                                  ? `${property.bedrooms} Beds · ${property.bathrooms} Baths · `
                                  : ''}
                                {formatArea(property.sqft, areaUnit, market.locale)}
                                {property.parking > 0 ? ` · ${property.parking} Park` : ''}
                              </p>
                              <Link
                                href={`/properties/${property.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline shrink-0"
                              >
                                <span>Inspect</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {paginated.totalPages > 1 && (
                    <nav
                      aria-label="Listings pagination"
                      className="pt-4 flex items-center justify-between gap-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12"
                    >
                      <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] tabular-nums">
                        Showing {paginated.startIndex + 1}–{paginated.endIndex} of{' '}
                        {paginated.totalItems}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={paginated.page <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="h-9 px-3 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Prev</span>
                        </button>
                        {Array.from(
                          { length: paginated.totalPages },
                          (_, i) => i + 1
                        ).map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setPage(num)}
                            aria-current={num === paginated.page ? 'page' : undefined}
                            className={`w-9 h-9 rounded-xl text-xs font-semibold tabular-nums cursor-pointer ${
                              num === paginated.page
                                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                                : 'border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-[#1B1B1B] dark:text-[#FFFDF8]'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={paginated.page >= paginated.totalPages}
                          onClick={() =>
                            setPage((p) => Math.min(paginated.totalPages, p + 1))
                          }
                          className="h-9 px-3 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter listings"
          className="fixed inset-0 z-[70] lg:hidden flex"
        >
          <div
            className="flex-1 bg-[#0B2B2B]/65 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="w-full max-w-sm bg-[#FFFDF8] dark:bg-[#123C3A] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
              <h2 className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                Refine Portfolio
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 rounded-xl bg-[#0B2B2B]/8 dark:bg-[#FFFDF8]/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
