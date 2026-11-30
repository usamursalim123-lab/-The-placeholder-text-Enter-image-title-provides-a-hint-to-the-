import type { ListingMode, Property, PropertyCategory, SearchFilters } from './types';

export interface BudgetOption {
  value: string;
  label: string;
  min: number;
  max: number | null;
}

export const BUY_BUDGET_OPTIONS: BudgetOption[] = [
  { value: 'any', label: 'Any Budget', min: 0, max: null },
  { value: 'under-2m', label: 'Up to $2M', min: 0, max: 2_000_000 },
  { value: '2m-5m', label: '$2M – $5M', min: 2_000_000, max: 5_000_000 },
  { value: '5m-10m', label: '$5M – $10M', min: 5_000_000, max: 10_000_000 },
  { value: 'over-10m', label: '$10M+', min: 10_000_000, max: null },
];

export const RENT_BUDGET_OPTIONS: BudgetOption[] = [
  { value: 'any', label: 'Any Monthly Rent', min: 0, max: null },
  { value: 'under-10k', label: 'Up to $10K/mo', min: 0, max: 10_000 },
  { value: '10k-20k', label: '$10K – $20K/mo', min: 10_000, max: 20_000 },
  { value: 'over-20k', label: '$20K+/mo', min: 20_000, max: null },
];

export const DEFAULT_FILTERS: SearchFilters = {
  mode: 'buy',
  location: '',
  category: 'All',
  budget: 'any',
  bedrooms: 'any',
};

export function getBudgetOptions(mode: ListingMode): BudgetOption[] {
  return mode === 'rent' ? RENT_BUDGET_OPTIONS : BUY_BUDGET_OPTIONS;
}

export function isFilterActive(filters: SearchFilters): boolean {
  return (
    filters.mode !== 'buy' ||
    filters.location.trim().length > 0 ||
    filters.category !== 'All' ||
    filters.budget !== 'any' ||
    filters.bedrooms !== 'any'
  );
}

/**
 * Pure property search and filter engine.
 */
export function filterProperties(
  properties: Property[],
  filters: SearchFilters
): Property[] {
  const query = filters.location.trim().toLowerCase();
  const budgetList = getBudgetOptions(filters.mode);
  const selectedBudget = budgetList.find((b) => b.value === filters.budget);
  const minBedrooms =
    filters.bedrooms === 'any' ? null : Number.parseInt(filters.bedrooms, 10);

  return properties.filter((property) => {
    if (property.mode !== filters.mode) return false;

    if (filters.category !== 'All' && property.category !== filters.category) {
      return false;
    }

    if (query.length > 0) {
      const searchable = `${property.city} ${property.neighborhood} ${property.title} ${property.category}`.toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    if (selectedBudget && selectedBudget.value !== 'any') {
      if (property.price < selectedBudget.min) return false;
      if (selectedBudget.max !== null && property.price > selectedBudget.max) {
        return false;
      }
    }

    if (minBedrooms !== null && !Number.isNaN(minBedrooms)) {
      // Plots and Commercial spaces have 0 bedrooms; only enforce bedroom filter when property supports bedrooms or user explicitly requires >= 1
      if (property.bedrooms < minBedrooms) return false;
    }

    return true;
  });
}

export function countPropertiesByCategory(
  properties: Property[]
): Record<PropertyCategory, number> {
  const counts: Record<PropertyCategory, number> = {
    Apartment: 0,
    Villa: 0,
    House: 0,
    Plot: 0,
    Commercial: 0,
    Penthouse: 0,
  };
  for (const prop of properties) {
    counts[prop.category] = (counts[prop.category] ?? 0) + 1;
  }
  return counts;
}

export function countPropertiesByCity(
  properties: Property[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const prop of properties) {
    counts[prop.city] = (counts[prop.city] ?? 0) + 1;
  }
  return counts;
}

export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateInquiryForm(fields: {
  name: string;
  email: string;
  message?: string;
  requireMessage?: boolean;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (fields.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  if (!validateEmail(fields.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (fields.requireMessage && (!fields.message || fields.message.trim().length < 10)) {
    errors.message = 'Please share a brief note (at least 10 characters).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
