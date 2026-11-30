'use client';

import React, { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Calculator } from 'lucide-react';
import Link from 'next/link';
import { CURRENCIES, type CurrencyCode } from '@/lib/currency';
import { MARKETS, type MarketId } from '@/config/markets';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';
import EmiSuite from './EmiSuite';

export default function EmiStandaloneClient() {
  const searchParams = useSearchParams();
  const { setCurrency, setMarketId, market } = usePortalStore();

  const priceParam = Number(searchParams.get('price') || 0);
  const dpParam = Number(searchParams.get('dp') || 0);
  const rateParam = Number(searchParams.get('rate') || 0);
  const tenureParam = Number(searchParams.get('tenure') || 0);
  const unitParam = searchParams.get('unit') === 'months' ? 'months' : 'years';
  const currencyParam = searchParams.get('currency');
  const marketParam = searchParams.get('market');
  const propertyId = searchParams.get('propertyId') || undefined;
  const propertyTitle = searchParams.get('title') || undefined;

  useEffect(() => {
    if (marketParam && marketParam in MARKETS) {
      setMarketId(marketParam as MarketId, { syncDefaults: false });
    }
    if (currencyParam && currencyParam in CURRENCIES) {
      setCurrency(currencyParam as CurrencyCode);
    }
  }, [marketParam, currencyParam, setCurrency, setMarketId]);

  const initialPrice = priceParam > 50_000 ? priceParam : 1_850_000;
  const initialDp =
    dpParam >= 5 && dpParam <= 85 ? dpParam : market.mortgage.defaultDownPaymentPercent;
  const initialRate =
    rateParam >= 1 && rateParam <= 15 ? rateParam : market.mortgage.defaultRate;
  const initialTenure =
    tenureParam >= 1
      ? tenureParam
      : unitParam === 'months'
        ? market.mortgage.defaultTenureYears * 12
        : market.mortgage.defaultTenureYears;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <Link
                href="/buy"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8] mb-3"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Explore Buy Portfolio</span>
              </Link>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent dark:text-[#E8A34F] flex items-center gap-1.5">
                <Calculator className="w-4 h-4" />
                <span>
                  {market.flag} {market.name} · Mortgage &amp; Closing Tax Suite
                </span>
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                Mortgage &amp; Affordability Calculator
              </h1>
              <p className="mt-2 text-sm text-[#6B6B6B] dark:text-[#A9BBB4] max-w-2xl">
                Model monthly mortgage payments, PITI or offset accounts, regional stamp duty / notary taxes, amortization schedules, extra payments, and lender pre-approval.
              </p>
            </div>
          </div>

          <EmiSuite
            key={`${market.id}-${initialPrice}-${initialDp}-${initialRate}-${initialTenure}-${unitParam}`}
            initialPropertyPriceUsd={initialPrice}
            initialDownPaymentPercent={initialDp}
            initialInterestRate={initialRate}
            initialTenureValue={initialTenure}
            initialTenureUnit={unitParam}
            propertyId={propertyId}
            propertyTitle={propertyTitle}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
