import type { AreaUnit, MarketProfile, RentPeriod, SupportedCurrency } from '@/config/markets';

export type CurrencyCode = SupportedCurrency;

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  /** Multiplier from base USD data values */
  rateFromUsd: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    locale: 'en-US',
    rateFromUsd: 1,
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    label: 'CAD (CA$)',
    locale: 'en-CA',
    rateFromUsd: 1.38,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    locale: 'en-GB',
    rateFromUsd: 0.79,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    label: 'AUD (A$)',
    locale: 'en-AU',
    rateFromUsd: 1.54,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    locale: 'de-DE',
    rateFromUsd: 0.92,
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(CURRENCIES);

export const SQFT_PER_SQM = 10.7639104;

export function convertFromUsd(amountUsd: number, currency: CurrencyCode): number {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  return amountUsd * cfg.rateFromUsd;
}

export function convertToUsd(amountInCurrency: number, currency: CurrencyCode): number {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  return amountInCurrency / cfg.rateFromUsd;
}

/**
 * Formats an amount already denominated in `currency` using Intl.NumberFormat.
 */
export function formatAmountInCurrency(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; locale?: string; maximumFractionDigits?: number }
): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  const safe = Number.isFinite(amount) ? amount : 0;
  const locale = options?.locale ?? cfg.locale;

  if (options?.compact) {
    const sign = safe < 0 ? '-' : '';
    const abs = Math.abs(safe);
    if (abs >= 1_000_000) {
      const scaled = abs / 1_000_000;
      const num = new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(scaled);
      return `${sign}${cfg.symbol}${num}M`;
    }
    if (abs >= 1_000) {
      const scaled = abs / 1_000;
      const num = new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }).format(scaled);
      return `${sign}${cfg.symbol}${num}K`;
    }
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: cfg.code,
    maximumFractionDigits: options?.maximumFractionDigits ?? 0,
  }).format(Math.round(safe));
}

/**
 * Converts a base USD price into the target currency and formats it with Intl.NumberFormat.
 */
export function formatUsdPrice(
  priceUsd: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; period?: string; locale?: string }
): string {
  const converted = convertFromUsd(priceUsd, currency);
  const base = formatAmountInCurrency(converted, currency, {
    compact: options?.compact,
    locale: options?.locale,
  });
  return options?.period ? `${base}${options.period}` : base;
}

/**
 * Formats a rental price (stored as base USD per month) into either /mo (US/CA/UK/EU) or /wk (AU).
 */
export function formatRentalPrice(
  monthlyPriceUsd: number,
  currency: CurrencyCode,
  rentPeriod: RentPeriod,
  options?: { compact?: boolean; locale?: string }
): string {
  const adjustedUsd =
    rentPeriod === 'week' ? (monthlyPriceUsd * 12) / 52 : monthlyPriceUsd;
  const suffix = rentPeriod === 'week' ? '/wk' : '/mo';
  return formatUsdPrice(adjustedUsd, currency, {
    compact: options?.compact,
    locale: options?.locale,
    period: suffix,
  });
}

/**
 * Formats property price cleanly for either 'buy' or 'rent' honoring market rentPeriod.
 */
export function formatPropertyPrice(
  priceUsd: number,
  mode: 'buy' | 'rent',
  currency: CurrencyCode,
  market: Pick<MarketProfile, 'rentPeriod' | 'locale'>,
  options?: { compact?: boolean }
): string {
  if (mode === 'rent') {
    return formatRentalPrice(priceUsd, currency, market.rentPeriod, {
      compact: options?.compact,
      locale: market.locale,
    });
  }
  return formatUsdPrice(priceUsd, currency, {
    compact: options?.compact ?? priceUsd >= 1_000_000,
    locale: market.locale,
  });
}

/**
 * Converts square feet to square meters or keeps square feet.
 */
export function convertArea(sqft: number, unit: AreaUnit): number {
  const safe = Math.max(0, Number.isFinite(sqft) ? sqft : 0);
  return unit === 'sqm' ? Math.round(safe / SQFT_PER_SQM) : Math.round(safe);
}

/**
 * Formats area with Intl.NumberFormat and proper unit label ('sq ft' or 'm²').
 */
export function formatArea(
  sqft: number,
  unit: AreaUnit,
  locale = 'en-US'
): string {
  const val = convertArea(sqft, unit);
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(val);
  return unit === 'sqm' ? `${formatted} m²` : `${formatted} sq ft`;
}
