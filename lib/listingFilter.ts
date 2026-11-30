import type {
  CouncilTaxBand,
  EpcRating,
  EuEnergyLabel,
  ListingFilters,
  ListingMode,
  MapBounds,
  Property,
  PropertyCategory,
  SortOption,
} from './types';
import { calculateDefaultPropertyEmi } from './mortgage';

export const ALL_PROPERTY_CATEGORIES: PropertyCategory[] = [
  'Apartment',
  'Villa',
  'House',
  'Penthouse',
  'Plot',
  'Commercial',
];

export const ALL_AMENITIES = [
  'Infinity Pool',
  'Private Elevator',
  '24/7 Concierge',
  'Wine Vault',
  'Wellness Spa',
  'Smart Home',
  'Solar Microgrid',
  'EV Charging',
  'Private Terrace',
  'Fitness Studio',
] as const;

export const PRICE_BOUNDS: Record<
  ListingMode,
  { min: number; max: number; step: number }
> = {
  buy: { min: 0, max: 20_000_000, step: 250_000 },
  rent: { min: 0, max: 40_000, step: 1_000 },
};

export const AREA_BOUNDS = { min: 0, max: 10_000, step: 250 };

const EPC_RANK: Record<EpcRating, number> = {
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  E: 5,
  F: 6,
  G: 7,
};

const EU_ENERGY_RANK: Record<EuEnergyLabel, number> = {
  'A++': 1,
  'A+': 2,
  A: 3,
  B: 4,
  C: 5,
  D: 6,
  E: 7,
  F: 8,
  G: 9,
};

export function createDefaultListingFilters(mode: ListingMode): ListingFilters {
  const bounds = PRICE_BOUNDS[mode];
  return {
    mode,
    types: [],
    location: '',
    priceMin: bounds.min,
    priceMax: bounds.max,
    minBedrooms: 0,
    minBathrooms: 0,
    areaMin: AREA_BOUNDS.min,
    areaMax: AREA_BOUNDS.max,
    furnishing: 'All',
    minParking: 0,
    amenities: [],
    possessionStatus: 'All',
    postedBy: 'All',
    verifiedOnly: false,
    maxMonthlyEmiUsd: null,
    mapBounds: null,
    marketScope: 'all',
    maxHoaMonthlyUsd: null,
    openHouseOnly: false,
    mlsQuery: '',
    tenure: 'All',
    minEpcRating: 'All',
    councilTaxBand: 'All',
    chainFreeOnly: false,
    newBuildOnly: false,
    sharedOwnershipOnly: false,
    auctionOnly: false,
    includeSold: true,
    minEnergyLabel: 'All',
  };
}

export function isPointInBounds(
  lat: number,
  lng: number,
  bounds: MapBounds
): boolean {
  const latIn = lat >= bounds.south && lat <= bounds.north;
  const lngIn =
    bounds.west <= bounds.east
      ? lng >= bounds.west && lng <= bounds.east
      : lng >= bounds.west || lng <= bounds.east;
  return latIn && lngIn;
}

export function filterListings(
  properties: Property[],
  filters: ListingFilters
): Property[] {
  const locationQuery = filters.location.trim().toLowerCase();
  const mlsQuery = (filters.mlsQuery ?? '').trim().toLowerCase();
  const modeBounds = PRICE_BOUNDS[filters.mode];

  return properties.filter((property) => {
    const md = property.marketDetails;

    if (property.mode !== filters.mode) return false;

    if (
      filters.marketScope === 'active' &&
      filters.activeMarketId &&
      md?.marketId !== filters.activeMarketId
    ) {
      return false;
    }

    // AU Sold toggle (if explicitly false, exclude sold listings)
    if (filters.includeSold === false && md?.isSold) {
      return false;
    }

    if (filters.types.length > 0 && !filters.types.includes(property.category)) {
      return false;
    }

    if (locationQuery) {
      const haystack = `${property.city} ${property.neighborhood} ${property.address} ${property.title} ${md?.mlsNumber ?? ''} ${md?.schoolDistrict ?? ''}`.toLowerCase();
      if (!haystack.includes(locationQuery)) return false;
    }

    if (mlsQuery) {
      const ref = `${md?.mlsNumber ?? ''} ${md?.cadastralRef ?? ''} ${property.id}`.toLowerCase();
      if (!ref.includes(mlsQuery)) return false;
    }

    if (property.price < filters.priceMin) return false;
    if (filters.priceMax < modeBounds.max && property.price > filters.priceMax) {
      return false;
    }

    if (
      filters.mode === 'buy' &&
      filters.maxMonthlyEmiUsd !== null &&
      filters.maxMonthlyEmiUsd > 0
    ) {
      const defaultPayment = calculateDefaultPropertyEmi(property.price);
      if (defaultPayment > filters.maxMonthlyEmiUsd) return false;
    }

    if (filters.minBedrooms > 0 && property.bedrooms < filters.minBedrooms) {
      return false;
    }

    if (filters.minBathrooms > 0 && property.bathrooms < filters.minBathrooms) {
      return false;
    }

    if (property.sqft < filters.areaMin) return false;
    if (filters.areaMax < AREA_BOUNDS.max && property.sqft > filters.areaMax) {
      return false;
    }

    if (
      filters.furnishing !== 'All' &&
      property.furnishing !== filters.furnishing
    ) {
      return false;
    }

    if (filters.minParking > 0 && property.parking < filters.minParking) {
      return false;
    }

    if (filters.amenities.length > 0) {
      const propAmenities = new Set(
        property.amenities.map((a) => a.toLowerCase())
      );
      for (const req of filters.amenities) {
        if (!propAmenities.has(req.toLowerCase())) return false;
      }
    }

    if (
      filters.possessionStatus !== 'All' &&
      property.possessionStatus !== filters.possessionStatus
    ) {
      return false;
    }

    if (filters.postedBy !== 'All' && property.postedBy !== filters.postedBy) {
      return false;
    }

    if (filters.verifiedOnly && !property.verified) {
      return false;
    }

    // US / CA specific filters
    if (
      typeof filters.maxHoaMonthlyUsd === 'number' &&
      filters.maxHoaMonthlyUsd > 0
    ) {
      const hoa = md?.hoaOrCondoFeeMonthlyUsd ?? 0;
      if (hoa > filters.maxHoaMonthlyUsd) return false;
    }

    if (filters.openHouseOnly) {
      if (!md?.openHouses || md.openHouses.length === 0) return false;
    }

    // UK specific filters
    if (filters.tenure && filters.tenure !== 'All') {
      if (md?.tenure !== filters.tenure) return false;
    }

    if (filters.minEpcRating && filters.minEpcRating !== 'All') {
      if (
        !md?.epcRating ||
        EPC_RANK[md.epcRating] > EPC_RANK[filters.minEpcRating]
      ) {
        return false;
      }
    }

    if (filters.councilTaxBand && filters.councilTaxBand !== 'All') {
      if (md?.councilTaxBand !== (filters.councilTaxBand as CouncilTaxBand)) {
        return false;
      }
    }

    if (filters.chainFreeOnly && !md?.chainFree) return false;
    if (filters.newBuildOnly && !md?.newBuild) return false;
    if (filters.sharedOwnershipOnly && !md?.sharedOwnership) return false;

    // AU specific filters
    if (filters.auctionOnly && !md?.auctionDate) return false;

    // EU specific filters
    if (filters.minEnergyLabel && filters.minEnergyLabel !== 'All') {
      if (
        !md?.energyLabel ||
        EU_ENERGY_RANK[md.energyLabel] > EU_ENERGY_RANK[filters.minEnergyLabel]
      ) {
        return false;
      }
    }

    if (
      filters.mapBounds &&
      !isPointInBounds(property.lat, property.lng, filters.mapBounds)
    ) {
      return false;
    }

    return true;
  });
}

export function sortListings(
  properties: Property[],
  sort: SortOption
): Property[] {
  const copy = [...properties];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'area-desc':
      return copy.sort((a, b) => b.sqft - a.sqft);
    case 'newest':
      return copy.sort((a, b) => b.yearBuilt - a.yearBuilt || b.price - a.price);
    case 'featured':
    default:
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.verified !== b.verified) return a.verified ? -1 : 1;
        return b.price - a.price;
      });
  }
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
}

export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), totalPages);
  const startIndex = (page - 1) * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, totalItems);
  return {
    items: items.slice(startIndex, endIndex),
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  };
}

export function countActiveFilters(filters: ListingFilters): number {
  const defaults = createDefaultListingFilters(filters.mode);
  let count = 0;
  if (filters.types.length > 0) count += filters.types.length;
  if (filters.location.trim().length > 0) count += 1;
  if (filters.priceMin > defaults.priceMin || filters.priceMax < defaults.priceMax)
    count += 1;
  if (filters.minBedrooms > 0) count += 1;
  if (filters.minBathrooms > 0) count += 1;
  if (filters.areaMin > defaults.areaMin || filters.areaMax < defaults.areaMax)
    count += 1;
  if (filters.furnishing !== 'All') count += 1;
  if (filters.minParking > 0) count += 1;
  if (filters.amenities.length > 0) count += filters.amenities.length;
  if (filters.possessionStatus !== 'All') count += 1;
  if (filters.postedBy !== 'All') count += 1;
  if (filters.verifiedOnly) count += 1;
  if (filters.maxMonthlyEmiUsd !== null && filters.maxMonthlyEmiUsd > 0) count += 1;
  if (filters.mapBounds) count += 1;
  if (filters.marketScope === 'active') count += 1;
  if (filters.maxHoaMonthlyUsd && filters.maxHoaMonthlyUsd > 0) count += 1;
  if (filters.openHouseOnly) count += 1;
  if (filters.mlsQuery && filters.mlsQuery.trim().length > 0) count += 1;
  if (filters.tenure && filters.tenure !== 'All') count += 1;
  if (filters.minEpcRating && filters.minEpcRating !== 'All') count += 1;
  if (filters.councilTaxBand && filters.councilTaxBand !== 'All') count += 1;
  if (filters.chainFreeOnly) count += 1;
  if (filters.newBuildOnly) count += 1;
  if (filters.sharedOwnershipOnly) count += 1;
  if (filters.auctionOnly) count += 1;
  if (filters.includeSold === false) count += 1;
  if (filters.minEnergyLabel && filters.minEnergyLabel !== 'All') count += 1;
  return count;
}

/** Haversine distance in kilometers between two lat/lng coordinates */
export function calculateDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Formats straight-line distance and estimated walk/drive minutes cleanly */
export function estimateTravelMetrics(
  distanceKm: number,
  useMetric = false
): {
  distanceLabel: string;
  walkMinutes: number;
  driveMinutes: number;
} {
  const safeKm = Math.max(0.05, distanceKm);
  let distanceLabel: string;
  if (useMetric) {
    distanceLabel =
      safeKm < 1 ? `${Math.round(safeKm * 1000)} m` : `${safeKm.toFixed(1)} km`;
  } else {
    const miles = safeKm * 0.621371;
    distanceLabel =
      miles < 0.2
        ? `${Math.round(miles * 5280)} ft`
        : `${miles.toFixed(1)} mi`;
  }
  const routedKm = safeKm * 1.25;
  const walkMinutes = Math.max(1, Math.round((routedKm / 4.8) * 60));
  const driveMinutes = Math.max(1, Math.round((routedKm / 28) * 60));
  return { distanceLabel, walkMinutes, driveMinutes };
}

export function formatCompactPinPrice(price: number, mode: ListingMode): string {
  if (mode === 'rent') {
    if (price >= 1000) {
      const k = Math.round((price / 1000) * 10) / 10;
      return `$${k}k/mo`;
    }
    return `$${price}/mo`;
  }
  if (price >= 1_000_000) {
    const m = Math.round((price / 1_000_000) * 100) / 100;
    return `$${m}M`;
  }
  return `$${Math.round(price / 1000)}k`;
}

export function findSimilarProperties(
  target: Property,
  allProperties: Property[],
  limit = 3
): Property[] {
  return allProperties
    .filter((p) => p.id !== target.id)
    .map((p) => {
      let score = 0;
      if (p.mode === target.mode) score += 4;
      if (p.marketDetails?.marketId === target.marketDetails?.marketId) score += 3;
      if (p.category === target.category) score += 3;
      if (p.city === target.city) score += 2;
      const priceDiffRatio =
        Math.abs(p.price - target.price) / Math.max(1, target.price);
      if (priceDiffRatio < 0.35) score += 2;
      return { property: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.property);
}
