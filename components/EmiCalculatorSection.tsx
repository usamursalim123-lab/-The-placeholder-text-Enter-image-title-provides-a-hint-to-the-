'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Calculator } from 'lucide-react';
import { calculateMortgage } from '@/lib/mortgage';
import { calculatePitiBreakdown } from '@/lib/marketTaxes';
import { formatUsdPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';

interface EmiCalculatorSectionProps {
  onScheduleFinancingCall: (monthlyPayment: number, propertyPrice: number) => void;
}

export default function EmiCalculatorSection({
  onScheduleFinancingCall,
}: EmiCalculatorSectionProps) {
  const { currency, market } = usePortalStore();
  const [propertyPrice, setPropertyPrice] = useState(2_500_000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [annualInterestRate, setAnnualInterestRate] = useState(
    market.mortgage.defaultRate
  );
  const [tenureYears, setTenureYears] = useState(
    market.mortgage.defaultTenureYears
  );

  const breakdown = useMemo(
    () =>
      calculateMortgage({
        propertyPrice,
        downPaymentPercent,
        annualInterestRate,
        tenureYears,
      }),
    [propertyPrice, downPaymentPercent, annualInterestRate, tenureYears]
  );

  const piti = useMemo(
    () =>
      calculatePitiBreakdown({
        propertyPriceLocal: propertyPrice,
        monthlyPrincipalAndInterestLocal: breakdown.monthlyEmi,
        annualPropertyTaxRatePct: market.mortgage.defaultPropertyTaxRatePct,
        annualHomeInsuranceLocal: market.mortgage.defaultHomeInsuranceAnnualUsd,
        monthlyHoaOrCondoLocal: market.mortgage.defaultHoaMonthlyUsd,
      }),
    [propertyPrice, breakdown.monthlyEmi, market]
  );

  const fullSuiteHref = `/mortgage-calculator?price=${propertyPrice}&dp=${downPaymentPercent}&rate=${annualInterestRate}&tenure=${tenureYears}&unit=years&market=${market.id}`;
  const headlineMonthly = market.mortgage.supportsPiti
    ? piti.totalMonthlyPayment
    : breakdown.monthlyEmi;

  const fmt = (val: number, compact = false) =>
    formatUsdPrice(val, currency, { compact, locale: market.locale });

  return (
    <section id="calculator" className="py-20 sm:py-24 scroll-mt-20">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Controls */}
          <div className="lg:col-span-7 card-surface rounded-2xl p-6 sm:p-9 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                <p className="text-[13px] font-medium tracking-[0.12em] text-brand-accent dark:text-[#E8A34F]">
                  {market.flag} Private Mortgage Desk · {market.shortName}
                </p>
                <Link
                  href={fullSuiteHref}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2B2B] dark:text-[#E8A34F] hover:underline"
                >
                  <span>Open Full Mortgage, Taxes &amp; Affordability Suite</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                Estimate Your Monthly Mortgage Payment
              </h2>
              <p className="mt-2.5 text-[15px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                Model real-time amortization, {market.mortgage.supportsPiti ? 'PITI housing costs, ' : ''}{market.mortgage.purchaseTax.label.toLowerCase()}, prepayments, and local lender rates in {currency}.
              </p>

              <div className="mt-8 space-y-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="mortgage-price"
                      className="text-[14px] font-medium text-[#1B1B1B] dark:text-[#F3EBDD]"
                    >
                      Property Value
                    </label>
                    <span className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {fmt(propertyPrice)}
                    </span>
                  </div>
                  <input
                    id="mortgage-price"
                    type="range"
                    min={500_000}
                    max={15_000_000}
                    step={250_000}
                    value={propertyPrice}
                    onChange={(e) => setPropertyPrice(Number(e.target.value))}
                    className="vespera-range"
                  />
                  <div className="flex justify-between text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4] mt-1.5 tabular-nums">
                    <span>{fmt(500_000, true)}</span>
                    <span>{fmt(15_000_000, true)}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="mortgage-downpayment"
                      className="text-[14px] font-medium text-[#1B1B1B] dark:text-[#F3EBDD]"
                    >
                      {market.terminology.downPaymentLabel} ({downPaymentPercent}%) · LTV {Math.round(breakdown.ltvRatio)}%
                    </label>
                    <span className="text-[15px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {fmt(breakdown.downPayment)}
                    </span>
                  </div>
                  <input
                    id="mortgage-downpayment"
                    type="range"
                    min={10}
                    max={60}
                    step={5}
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                    className="vespera-range"
                  />
                  <div className="flex justify-between text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4] mt-1.5 tabular-nums">
                    <span>10%</span>
                    <span>60%</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="mortgage-rate"
                        className="text-[14px] font-medium text-[#1B1B1B] dark:text-[#F3EBDD]"
                      >
                        Interest Rate
                      </label>
                      <span className="text-[15px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                        {annualInterestRate.toFixed(2)}%
                      </span>
                    </div>
                    <input
                      id="mortgage-rate"
                      type="range"
                      min={2.5}
                      max={11}
                      step={0.05}
                      value={annualInterestRate}
                      onChange={(e) => setAnnualInterestRate(Number(e.target.value))}
                      className="vespera-range"
                    />
                    <div className="flex justify-between text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4] mt-1.5 tabular-nums">
                      <span>2.5%</span>
                      <span>11.0%</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="mortgage-tenure"
                        className="text-[14px] font-medium text-[#1B1B1B] dark:text-[#F3EBDD]"
                      >
                        {market.terminology.tenureLabel}
                      </label>
                      <span className="text-[15px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                        {tenureYears} Years
                      </span>
                    </div>
                    <input
                      id="mortgage-tenure"
                      type="range"
                      min={10}
                      max={35}
                      step={5}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="vespera-range"
                    />
                    <div className="flex justify-between text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4] mt-1.5 tabular-nums">
                      <span>10 yrs</span>
                      <span>35 yrs</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Mortgage Readout */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-teal-forest text-[#FFFDF8] p-6 sm:p-9 border border-[#F3EBDD]/14 shadow-[0_24px_56px_-18px_rgba(11,43,43,0.48)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-5 border-b border-[#F3EBDD]/15">
                <span className="text-[13px] font-medium text-[#9DB4A0]">
                  {market.mortgage.supportsPiti
                    ? 'Estimated Monthly Payment (incl. PITI)'
                    : 'Estimated Monthly Mortgage Payment'}
                </span>
                <Calculator className="w-4 h-4 text-[#E8A34F]" />
              </div>

              <p
                data-testid="mortgage-monthly-output"
                className="mt-6 font-display text-4xl sm:text-5xl font-semibold text-[#FFFDF8] tabular-nums tracking-tight"
              >
                {fmt(headlineMonthly)}
                <span className="text-lg font-sans font-normal text-[#9DB4A0]">
                  {' '}
                  / mo
                </span>
              </p>

              <div className="mt-7">
                <div className="h-3 w-full rounded-full overflow-hidden bg-[#0B2B2B]/65 flex">
                  <div
                    className="h-full bg-[#9DB4A0] transition-all duration-300"
                    style={{ width: `${Math.round(breakdown.principalRatio)}%` }}
                  />
                  <div
                    className="h-full bg-gradient-copper-amber transition-all duration-300"
                    style={{ width: `${Math.round(breakdown.interestRatio)}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[12px] text-[#F3EBDD]/80 tabular-nums">
                  <span>Principal ({Math.round(breakdown.principalRatio)}%)</span>
                  <span>Total Interest ({Math.round(breakdown.interestRatio)}%)</span>
                </div>
              </div>

              <dl className="mt-7 space-y-3.5 text-[14px]">
                <div className="flex items-center justify-between py-2.5 border-b border-[#F3EBDD]/12">
                  <dt className="text-[#9DB4A0]">Mortgage Principal</dt>
                  <dd className="font-semibold text-[#FFFDF8] tabular-nums">
                    {fmt(breakdown.loanAmount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-[#F3EBDD]/12">
                  <dt className="text-[#9DB4A0]">Principal &amp; Interest Only</dt>
                  <dd className="font-semibold text-[#FFFDF8] tabular-nums">
                    {fmt(breakdown.monthlyEmi)}/mo
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#9DB4A0]">Total Interest ({tenureYears} yrs)</dt>
                  <dd className="font-semibold text-[#E8A34F] tabular-nums">
                    {fmt(breakdown.totalInterest)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 pt-6 border-t border-[#F3EBDD]/15 space-y-3">
              <Link
                href={fullSuiteHref}
                className="w-full h-12 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold flex items-center justify-center gap-2 shadow-md transition-transform duration-150 hover:-translate-y-0.5"
              >
                <span>Stamp Duty, Amortization &amp; Lenders</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  onScheduleFinancingCall(headlineMonthly, propertyPrice)
                }
                className="w-full h-10 rounded-xl border border-[#F3EBDD]/20 hover:bg-[#FFFDF8]/10 text-[#F3EBDD] text-[13px] font-medium transition-colors cursor-pointer"
              >
                Request Private Bank Pre-Approval
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
