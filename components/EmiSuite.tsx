'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Building2,
  Calculator,
  Calendar,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Landmark,
  Printer,
  Share2,
  Sparkles,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  aggregateYearlyAmortization,
  buildMonthlyAmortizationSchedule,
  buildTenureComparison,
  calculateAffordability,
  calculateMortgage,
  calculateRawEmi,
  simulatePrepayment,
} from '@/lib/mortgage';
import {
  calculatePitiBreakdown,
  simulateOffsetAccount,
} from '@/lib/marketTaxes';
import {
  convertFromUsd,
  convertToUsd,
  CURRENCIES,
  formatAmountInCurrency,
  formatUsdPrice,
} from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';
import { BalanceStackedAreaChart, PrincipalInterestDonut } from './EmiCharts';
import MarketTaxCalculatorPanel from './MarketTaxCalculatorPanel';

export interface EmiSuiteProps {
  initialPropertyPriceUsd?: number;
  propertyId?: string;
  propertyTitle?: string;
  initialDownPaymentPercent?: number;
  initialInterestRate?: number;
  initialTenureValue?: number;
  initialTenureUnit?: 'years' | 'months';
  initialHoaMonthlyUsd?: number;
  compactHeader?: boolean;
}

type SuiteTab =
  | 'calculator'
  | 'taxes'
  | 'tenure'
  | 'amortization'
  | 'prepayment'
  | 'affordability'
  | 'lenders';

export default function EmiSuite({
  initialPropertyPriceUsd = 3_500_000,
  propertyId,
  propertyTitle,
  initialDownPaymentPercent,
  initialInterestRate,
  initialTenureValue,
  initialTenureUnit = 'years',
  initialHoaMonthlyUsd,
  compactHeader = false,
}: EmiSuiteProps) {
  const { t } = useTranslation();
  const {
    currency,
    market,
    branding,
    signedInUser,
    openAuthModal,
    addSavedCalculation,
    openLoanModal,
  } = usePortalStore();

  const currConfig = CURRENCIES[currency];

  const [activeTab, setActiveTab] = useState<SuiteTab>('calculator');
  const [propertyPriceUsd, setPropertyPriceUsd] = useState<number>(
    Math.max(100_000, initialPropertyPriceUsd)
  );
  const [downPaymentMode, setDownPaymentMode] = useState<'percent' | 'amount'>('percent');
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(
    initialDownPaymentPercent ?? market.mortgage.defaultDownPaymentPercent
  );
  const [downPaymentAmountUsd, setDownPaymentAmountUsd] = useState<number>(
    Math.round(
      initialPropertyPriceUsd *
        ((initialDownPaymentPercent ?? market.mortgage.defaultDownPaymentPercent) / 100)
    )
  );

  // Market-aware rate & UK fixed/tracker toggle
  const [ukRateType, setUkRateType] = useState<'fixed' | 'tracker'>('fixed');
  const [interestRate, setInterestRate] = useState<number>(
    initialInterestRate ?? market.mortgage.defaultRate
  );
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>(initialTenureUnit);
  const [tenureYears, setTenureYears] = useState<number>(
    initialTenureUnit === 'months'
      ? Math.max(1, Math.min(35, Math.round((initialTenureValue ?? 360) / 12)))
      : (initialTenureValue ?? market.mortgage.defaultTenureYears)
  );
  const [tenureMonthsInput, setTenureMonthsInput] = useState<number>(
    initialTenureUnit === 'months'
      ? Math.max(12, Math.min(420, initialTenureValue ?? 360))
      : (initialTenureValue ?? market.mortgage.defaultTenureYears) * 12
  );

  // US / CA PITI inputs
  const [includePiti, setIncludePiti] = useState<boolean>(true);
  const [propertyTaxRatePct, setPropertyTaxRatePct] = useState<number>(
    market.mortgage.defaultPropertyTaxRatePct
  );
  const [homeInsuranceAnnualUsd, setHomeInsuranceAnnualUsd] = useState<number>(
    market.mortgage.defaultHomeInsuranceAnnualUsd
  );
  const [hoaMonthlyUsd, setHoaMonthlyUsd] = useState<number>(
    initialHoaMonthlyUsd ?? market.mortgage.defaultHoaMonthlyUsd
  );

  // Australia Offset Account balance (stored in base USD)
  const [offsetBalanceUsd, setOffsetBalanceUsd] = useState<number>(120_000);

  // Amortization granularity
  const [amortView, setAmortView] = useState<'yearly' | 'monthly'>('yearly');

  // Prepayment simulator inputs
  const [prepaymentAmountUsd, setPrepaymentAmountUsd] = useState<number>(
    Math.round(initialPropertyPriceUsd * 0.08)
  );
  const [prepaymentDateStr, setPrepaymentDateStr] = useState<string>('2028-06');

  // Affordability calculator inputs (USD base, formatted in active currency)
  const [monthlyIncomeUsd, setMonthlyIncomeUsd] = useState<number>(45_000);
  const [existingDebtsUsd, setExistingDebtsUsd] = useState<number>(3_500);
  const [monthlyExpensesUsd, setMonthlyExpensesUsd] = useState<number>(9_000);
  const [affordDownPct, setAffordDownPct] = useState<number>(20);
  const [affordTenureYears, setAffordTenureYears] = useState<number>(
    market.mortgage.defaultTenureYears
  );

  // Save & Share feedback
  const [savedToast, setSavedToast] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const tenureMonths =
    tenureUnit === 'years' ? tenureYears * 12 : tenureMonthsInput;

  const effectiveRate =
    market.mortgage.supportsFixedTracker && ukRateType === 'tracker'
      ? Number((interestRate + 0.35).toFixed(2))
      : interestRate;

  const effectiveDownPaymentUsd =
    downPaymentMode === 'percent'
      ? (propertyPriceUsd * downPaymentPercent) / 100
      : Math.min(propertyPriceUsd, Math.max(0, downPaymentAmountUsd));

  const mortgage = useMemo(
    () =>
      calculateMortgage({
        propertyPrice: propertyPriceUsd,
        downPaymentAmount: effectiveDownPaymentUsd,
        annualInterestRate: effectiveRate,
        tenureMonths,
      }),
    [propertyPriceUsd, effectiveDownPaymentUsd, effectiveRate, tenureMonths]
  );

  const pitiUsd = useMemo(
    () =>
      calculatePitiBreakdown({
        propertyPriceLocal: propertyPriceUsd,
        monthlyPrincipalAndInterestLocal: mortgage.monthlyEmi,
        annualPropertyTaxRatePct: propertyTaxRatePct,
        annualHomeInsuranceLocal: homeInsuranceAnnualUsd,
        monthlyHoaOrCondoLocal: hoaMonthlyUsd,
      }),
    [
      propertyPriceUsd,
      mortgage.monthlyEmi,
      propertyTaxRatePct,
      homeInsuranceAnnualUsd,
      hoaMonthlyUsd,
    ]
  );

  const auOffsetSim = useMemo(
    () =>
      simulateOffsetAccount(
        mortgage.loanAmount,
        effectiveRate,
        tenureMonths,
        offsetBalanceUsd
      ),
    [mortgage.loanAmount, effectiveRate, tenureMonths, offsetBalanceUsd]
  );

  const monthlySchedule = useMemo(
    () =>
      buildMonthlyAmortizationSchedule(
        mortgage.loanAmount,
        effectiveRate,
        tenureMonths
      ),
    [mortgage.loanAmount, effectiveRate, tenureMonths]
  );

  const yearlySchedule = useMemo(
    () => aggregateYearlyAmortization(monthlySchedule),
    [monthlySchedule]
  );

  const tenureComparison = useMemo(
    () =>
      buildTenureComparison(
        mortgage.loanAmount,
        effectiveRate,
        market.mortgage.tenureOptions
      ),
    [mortgage.loanAmount, effectiveRate, market.mortgage.tenureOptions]
  );

  const prepaymentMonthIndex = useMemo(() => {
    const parts = prepaymentDateStr.split('-');
    if (parts.length !== 2) return 24;
    const targetYear = Number(parts[0]);
    const targetMonth = Number(parts[1]);
    const now = new Date();
    const diff =
      (targetYear - now.getFullYear()) * 12 + (targetMonth - (now.getMonth() + 1));
    return Math.min(Math.max(1, diff), Math.max(1, tenureMonths - 1));
  }, [prepaymentDateStr, tenureMonths]);

  const prepaymentResult = useMemo(
    () =>
      simulatePrepayment({
        loanAmount: mortgage.loanAmount,
        annualInterestRate: effectiveRate,
        tenureMonths,
        prepaymentAmount: prepaymentAmountUsd,
        prepaymentMonth: prepaymentMonthIndex,
      }),
    [
      mortgage.loanAmount,
      effectiveRate,
      tenureMonths,
      prepaymentAmountUsd,
      prepaymentMonthIndex,
    ]
  );

  const affordability = useMemo(
    () =>
      calculateAffordability({
        monthlyIncome: monthlyIncomeUsd,
        existingEmis: existingDebtsUsd,
        monthlyExpenses: monthlyExpensesUsd,
        annualInterestRate: effectiveRate,
        tenureYears: affordTenureYears,
        downPaymentPercent: affordDownPct,
      }),
    [
      monthlyIncomeUsd,
      existingDebtsUsd,
      monthlyExpensesUsd,
      effectiveRate,
      affordTenureYears,
      affordDownPct,
    ]
  );

  const handlePriceUsdChange = (nextUsd: number) => {
    const clamped = Math.max(50_000, Math.min(50_000_000, nextUsd));
    setPropertyPriceUsd(clamped);
    if (downPaymentMode === 'percent') {
      setDownPaymentAmountUsd(Math.round((clamped * downPaymentPercent) / 100));
    } else if (downPaymentAmountUsd > clamped) {
      setDownPaymentAmountUsd(Math.round(clamped * 0.2));
    }
  };

  const handleDownPercentChange = (pct: number) => {
    const clamped = Math.max(5, Math.min(85, pct));
    setDownPaymentPercent(clamped);
    setDownPaymentAmountUsd(Math.round((propertyPriceUsd * clamped) / 100));
  };

  const handleDownAmountLocalChange = (localAmt: number) => {
    const usd = convertToUsd(Math.max(0, localAmt), currency);
    const clampedUsd = Math.min(propertyPriceUsd * 0.9, usd);
    setDownPaymentAmountUsd(clampedUsd);
    setDownPaymentPercent(
      propertyPriceUsd > 0 ? Math.round((clampedUsd / propertyPriceUsd) * 100) : 20
    );
  };

  const handleTenureUnitSwitch = (unit: 'years' | 'months') => {
    if (unit === tenureUnit) return;
    if (unit === 'months') {
      setTenureMonthsInput(tenureYears * 12);
    } else {
      setTenureYears(Math.max(1, Math.min(35, Math.round(tenureMonthsInput / 12))));
    }
    setTenureUnit(unit);
  };

  const handleSaveCalculation = () => {
    if (!signedInUser) {
      openAuthModal();
      return;
    }
    addSavedCalculation({
      id: `calc-${Date.now()}`,
      label: propertyTitle
        ? `${propertyTitle} (${Math.round(tenureMonths / 12)}y @ ${effectiveRate}%)`
        : `${market.shortName} Mortgage (${formatUsdPrice(propertyPriceUsd, currency, { compact: true, locale: market.locale })})`,
      propertyId,
      propertyTitle,
      createdAt: new Date().toISOString(),
      currency,
      marketId: market.id,
      propertyPriceUsd,
      downPaymentPercent: Math.round(mortgage.downPaymentPercent),
      annualInterestRate: effectiveRate,
      tenureMonths,
      monthlyEmiUsd: mortgage.monthlyEmi,
      totalInterestUsd: mortgage.totalInterest,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3000);
  };

  const handleShareCalculation = async () => {
    const params = new URLSearchParams({
      price: String(Math.round(propertyPriceUsd)),
      dp: String(Math.round(mortgage.downPaymentPercent)),
      rate: String(effectiveRate),
      tenure: String(tenureUnit === 'years' ? tenureYears : tenureMonthsInput),
      unit: tenureUnit,
      currency,
      market: market.id,
    });
    if (propertyId) params.set('propertyId', propertyId);
    if (propertyTitle) params.set('title', propertyTitle);

    const shareUrl = `${window.location.origin}/mortgage-calculator?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 3000);
  };

  const handleExportCsv = () => {
    const isYearly = amortView === 'yearly';
    const headers = isYearly
      ? ['Year', `Annual Payment (${currency})`, `Principal (${currency})`, `Interest (${currency})`, `Ending Balance (${currency})`]
      : ['Month', 'Year', `Monthly Payment (${currency})`, `Principal (${currency})`, `Interest (${currency})`, `Remaining Balance (${currency})`];

    const rows = isYearly
      ? yearlySchedule.map((r) => [
          r.year,
          Math.round(convertFromUsd(r.totalEmi, currency)),
          Math.round(convertFromUsd(r.principalPaid, currency)),
          Math.round(convertFromUsd(r.interestPaid, currency)),
          Math.round(convertFromUsd(r.endingBalance, currency)),
        ])
      : monthlySchedule.map((r) => [
          r.month,
          r.year,
          Math.round(convertFromUsd(r.emi, currency)),
          Math.round(convertFromUsd(r.principal, currency)),
          Math.round(convertFromUsd(r.interest, currency)),
          Math.round(convertFromUsd(r.remainingBalance, currency)),
        ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mortgage-amortization-${amortView}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });

    doc.setFontSize(18);
    doc.text(`${branding.agencyName} — Mortgage Amortization Schedule`, 40, 48);
    doc.setFontSize(10);
    doc.text(
      `Market: ${market.name} (${currency}) | ${propertyTitle ? `Property: ${propertyTitle}` : 'Standalone Mortgage Estimate'}`,
      40,
      68
    );
    doc.text(
      `Loan: ${formatUsdPrice(mortgage.loanAmount, currency, { locale: market.locale })}  |  Rate: ${effectiveRate}%  |  Term: ${tenureMonths} mos  |  Payment: ${formatUsdPrice(mortgage.monthlyEmi, currency, { locale: market.locale })}/mo`,
      40,
      84
    );

    let y = 114;
    doc.setFontSize(9);
    doc.text('Year', 40, y);
    doc.text('Principal', 120, y);
    doc.text('Interest', 240, y);
    doc.text('Annual Payment', 350, y);
    doc.text('Ending Balance', 460, y);
    y += 14;

    yearlySchedule.forEach((row) => {
      if (y > 780) {
        doc.addPage();
        y = 48;
      }
      doc.text(`Yr ${row.year}`, 40, y);
      doc.text(formatUsdPrice(row.principalPaid, currency, { locale: market.locale }), 120, y);
      doc.text(formatUsdPrice(row.interestPaid, currency, { locale: market.locale }), 240, y);
      doc.text(formatUsdPrice(row.totalEmi, currency, { locale: market.locale }), 350, y);
      doc.text(formatUsdPrice(row.endingBalance, currency, { locale: market.locale }), 460, y);
      y += 16;
    });

    doc.save('mortgage-amortization-schedule.pdf');
  };

  const handlePrint = () => window.print();

  const fmtUsd = (val: number, compact = false) =>
    formatUsdPrice(val, currency, { compact, locale: market.locale });

  const tabs: Array<{ id: SuiteTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'calculator', label: t('mortgage.calculatorTab'), icon: Calculator },
    { id: 'taxes', label: t('mortgage.taxTab'), icon: Landmark },
    { id: 'tenure', label: t('mortgage.tenureTab'), icon: Calendar },
    { id: 'amortization', label: t('mortgage.amortizationTab'), icon: FileSpreadsheet },
    { id: 'prepayment', label: t('mortgage.prepaymentTab'), icon: TrendingDown },
    { id: 'affordability', label: t('mortgage.affordabilityTab'), icon: Wallet },
    { id: 'lenders', label: t('mortgage.lendersTab'), icon: Building2 },
  ];

  const maxYearsAllowed = Math.max(30, ...market.mortgage.tenureOptions);
  const displayedMonthlyHeadlineUsd =
    market.mortgage.supportsPiti && includePiti
      ? pitiUsd.totalMonthlyPayment
      : mortgage.monthlyEmi;

  return (
    <section
      aria-label="International Mortgage & Affordability Suite"
      className="card-surface rounded-2xl overflow-hidden"
    >
      {/* Suite Header & Save / Share Actions */}
      <div className="p-5 sm:p-7 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 bg-[#FFFDF8] dark:bg-[#123C3A]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-accent dark:text-[#E8A34F]">
              {market.flag} {market.name} · Mortgage &amp; Tax Intelligence ({currency})
            </p>
            <h3
              className={`font-display font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1 ${
                compactHeader ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {propertyTitle
                ? `Mortgage for ${propertyTitle}`
                : t('mortgage.suiteTitle')}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveCalculation}
              className="h-10 px-4 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/60 text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] inline-flex items-center gap-1.5 hover:border-[#C8643C] cursor-pointer"
            >
              {savedToast ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-brand-accent dark:text-[#E8A34F]" />
                  <span>Saved to Dashboard</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4 text-brand-accent dark:text-[#E8A34F]" />
                  <span>{t('mortgage.saveCalculation')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareCalculation}
              className="h-10 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              {shareCopied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t('mortgage.copied')}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>{t('mortgage.shareCalculation')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Mortgage suite sections"
          className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`h-10 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                    : 'bg-transparent text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-7">
        {/* TAB 1: MORTGAGE CALCULATOR + MARKET OPTIONS (PITI / FIXED-TRACKER / OFFSET) + CHARTS */}
        {activeTab === 'calculator' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* Sliders + Numeric Inputs */}
              <div className="lg:col-span-6 space-y-6">
                {/* Property Price */}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <label
                      htmlFor="suite-price-num"
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0]"
                    >
                      Property Price ({currency})
                    </label>
                    <input
                      id="suite-price-num"
                      type="number"
                      min={50_000}
                      step={10_000}
                      value={Math.round(convertFromUsd(propertyPriceUsd, currency))}
                      onChange={(e) =>
                        handlePriceUsdChange(
                          convertToUsd(Number(e.target.value) || 0, currency)
                        )
                      }
                      className="w-40 h-9 px-3 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-right text-sm font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums"
                    />
                  </div>
                  <input
                    aria-label="Property price slider"
                    type="range"
                    min={200_000}
                    max={20_000_000}
                    step={50_000}
                    value={Math.min(20_000_000, propertyPriceUsd)}
                    onChange={(e) => handlePriceUsdChange(Number(e.target.value))}
                    className="vespera-range"
                  />
                  <div className="flex justify-between text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-1 tabular-nums">
                    <span>{fmtUsd(200_000, true)}</span>
                    <span>{fmtUsd(20_000_000, true)}</span>
                  </div>
                </div>

                {/* Down Payment / Deposit (% or Amount Toggle) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0]">
                        {market.terminology.downPaymentLabel}
                      </span>
                      <div className="inline-flex rounded-lg bg-[#F3EBDD]/80 dark:bg-[#0B2B2B]/70 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setDownPaymentMode('percent')}
                          className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                            downPaymentMode === 'percent'
                              ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          %
                        </button>
                        <button
                          type="button"
                          onClick={() => setDownPaymentMode('amount')}
                          className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                            downPaymentMode === 'amount'
                              ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          {currConfig.symbol.trim()}
                        </button>
                      </div>
                    </div>

                    {downPaymentMode === 'percent' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] tabular-nums">
                          {fmtUsd(mortgage.downPayment, true)}
                        </span>
                        <input
                          aria-label="Down payment percentage"
                          type="number"
                          min={5}
                          max={85}
                          value={downPaymentPercent}
                          onChange={(e) => handleDownPercentChange(Number(e.target.value))}
                          className="w-20 h-9 px-2.5 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-right text-sm font-semibold tabular-nums"
                        />
                      </div>
                    ) : (
                      <input
                        aria-label="Down payment amount"
                        type="number"
                        min={0}
                        step={10_000}
                        value={Math.round(convertFromUsd(mortgage.downPayment, currency))}
                        onChange={(e) =>
                          handleDownAmountLocalChange(Number(e.target.value) || 0)
                        }
                        className="w-40 h-9 px-3 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-right text-sm font-semibold tabular-nums"
                      />
                    )}
                  </div>

                  {downPaymentMode === 'percent' ? (
                    <input
                      aria-label="Down payment percentage slider"
                      type="range"
                      min={5}
                      max={80}
                      step={1}
                      value={downPaymentPercent}
                      onChange={(e) => handleDownPercentChange(Number(e.target.value))}
                      className="vespera-range"
                    />
                  ) : (
                    <input
                      aria-label="Down payment amount slider"
                      type="range"
                      min={Math.round(propertyPriceUsd * 0.05)}
                      max={Math.round(propertyPriceUsd * 0.85)}
                      step={10_000}
                      value={Math.round(mortgage.downPayment)}
                      onChange={(e) => {
                        const usd = Number(e.target.value);
                        setDownPaymentAmountUsd(usd);
                        setDownPaymentPercent(Math.round((usd / propertyPriceUsd) * 100));
                      }}
                      className="vespera-range"
                    />
                  )}
                </div>

                {/* Auto-Calculated Loan Amount + LTV */}
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/60 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <div>
                    <span className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] block">
                      {t('mortgage.loanAmount')}
                    </span>
                    <span className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {fmtUsd(mortgage.loanAmount)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] block">
                      Loan-to-Value (LTV)
                    </span>
                    <span className="font-display text-lg font-semibold text-brand-accent dark:text-[#E8A34F] tabular-nums">
                      {mortgage.ltvRatio.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* UK Fixed vs Tracker Toggle */}
                {market.mortgage.supportsFixedTracker && (
                  <div className="p-3.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/16 bg-[#F3EBDD]/40 dark:bg-[#0B2B2B]/45 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        UK Mortgage Rate Structure
                      </span>
                      <div className="inline-flex rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] p-0.5 text-[11px] border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15">
                        <button
                          type="button"
                          onClick={() => setUkRateType('fixed')}
                          className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                            ukRateType === 'fixed'
                              ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          Fixed Rate
                        </button>
                        <button
                          type="button"
                          onClick={() => setUkRateType('tracker')}
                          className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                            ukRateType === 'tracker'
                              ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          BoE Tracker (+0.35%)
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                      {ukRateType === 'tracker'
                        ? `Tracks Bank of England Base Rate (${market.mortgage.baseRatePct ?? 4.5}%) + margin — effective rate ${effectiveRate.toFixed(2)}%.`
                        : 'Fixed introductory monthly payment protected against BoE Base Rate changes.'}
                    </p>
                  </div>
                )}

                {/* Interest Rate */}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <label
                      htmlFor="suite-rate-num"
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0]"
                    >
                      Interest Rate (% p.a.)
                    </label>
                    <input
                      id="suite-rate-num"
                      type="number"
                      min={market.mortgage.minRate}
                      max={market.mortgage.maxRate}
                      step={0.05}
                      value={interestRate}
                      onChange={(e) =>
                        setInterestRate(
                          Math.max(
                            market.mortgage.minRate,
                            Math.min(market.mortgage.maxRate, Number(e.target.value) || market.mortgage.defaultRate)
                          )
                        )
                      }
                      className="w-24 h-9 px-2.5 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-right text-sm font-semibold tabular-nums"
                    />
                  </div>
                  <input
                    aria-label="Interest rate slider"
                    type="range"
                    min={market.mortgage.minRate}
                    max={market.mortgage.maxRate}
                    step={0.05}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="vespera-range"
                  />
                  <div className="flex justify-between text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-1 tabular-nums">
                    <span>{market.mortgage.minRate.toFixed(1)}%</span>
                    <span>{market.mortgage.maxRate.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Loan Term (Years / Months + Market Presets) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0]">
                        {market.terminology.tenureLabel}
                      </span>
                      <div className="inline-flex rounded-lg bg-[#F3EBDD]/80 dark:bg-[#0B2B2B]/70 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleTenureUnitSwitch('years')}
                          className={`px-2.5 py-0.5 rounded-md font-semibold cursor-pointer ${
                            tenureUnit === 'years'
                              ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          Years
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTenureUnitSwitch('months')}
                          className={`px-2.5 py-0.5 rounded-md font-semibold cursor-pointer ${
                            tenureUnit === 'months'
                              ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          Months
                        </button>
                      </div>
                    </div>

                    <input
                      aria-label="Mortgage term numeric value"
                      type="number"
                      min={tenureUnit === 'years' ? 1 : 12}
                      max={tenureUnit === 'years' ? maxYearsAllowed : maxYearsAllowed * 12}
                      value={tenureUnit === 'years' ? tenureYears : tenureMonthsInput}
                      onChange={(e) => {
                        const v = Number(e.target.value) || 1;
                        if (tenureUnit === 'years') {
                          setTenureYears(Math.max(1, Math.min(maxYearsAllowed, v)));
                        } else {
                          setTenureMonthsInput(
                            Math.max(12, Math.min(maxYearsAllowed * 12, v))
                          );
                        }
                      }}
                      className="w-24 h-9 px-2.5 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-right text-sm font-semibold tabular-nums"
                    />
                  </div>

                  {/* Quick Market Term Buttons */}
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {market.mortgage.tenureOptions.map((yrs) => (
                      <button
                        key={yrs}
                        type="button"
                        onClick={() => {
                          setTenureUnit('years');
                          setTenureYears(yrs);
                          setTenureMonthsInput(yrs * 12);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          tenureUnit === 'years' && tenureYears === yrs
                            ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                            : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                        }`}
                      >
                        {yrs} yrs
                      </button>
                    ))}
                  </div>

                  <input
                    aria-label="Mortgage term slider"
                    type="range"
                    min={tenureUnit === 'years' ? 5 : 12}
                    max={tenureUnit === 'years' ? maxYearsAllowed : maxYearsAllowed * 12}
                    step={tenureUnit === 'years' ? 1 : 6}
                    value={tenureUnit === 'years' ? tenureYears : tenureMonthsInput}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (tenureUnit === 'years') {
                        setTenureYears(v);
                        setTenureMonthsInput(v * 12);
                      } else {
                        setTenureMonthsInput(v);
                        setTenureYears(Math.max(1, Math.round(v / 12)));
                      }
                    }}
                    className="vespera-range"
                  />
                </div>

                {/* US / CA PITI Housing Breakdown Controls */}
                {market.mortgage.supportsPiti && (
                  <div className="p-4 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 bg-[#F3EBDD]/40 dark:bg-[#0B2B2B]/45 space-y-3">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        Include PITI Breakdown ({market.terminology.propertyTaxLabel}, Insurance &amp; {market.terminology.hoaLabel})
                      </span>
                      <input
                        type="checkbox"
                        checked={includePiti}
                        onChange={(e) => setIncludePiti(e.target.checked)}
                        className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                      />
                    </label>
                    {includePiti && (
                      <div className="grid grid-cols-3 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                            Tax Rate (%/yr)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            min="0"
                            max="5"
                            value={propertyTaxRatePct}
                            onChange={(e) => setPropertyTaxRatePct(Number(e.target.value) || 0)}
                            className="w-full h-9 px-2.5 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                            Insurance ({currConfig.symbol.trim()}/yr)
                          </label>
                          <input
                            type="number"
                            step="250"
                            min="0"
                            value={Math.round(convertFromUsd(homeInsuranceAnnualUsd, currency))}
                            onChange={(e) =>
                              setHomeInsuranceAnnualUsd(
                                convertToUsd(Number(e.target.value) || 0, currency)
                              )
                            }
                            className="w-full h-9 px-2.5 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                            {market.id === 'CA' ? 'Condo' : 'HOA'} ({currConfig.symbol.trim()}/mo)
                          </label>
                          <input
                            type="number"
                            step="50"
                            min="0"
                            value={Math.round(convertFromUsd(hoaMonthlyUsd, currency))}
                            onChange={(e) =>
                              setHoaMonthlyUsd(
                                convertToUsd(Number(e.target.value) || 0, currency)
                              )
                            }
                            className="w-full h-9 px-2.5 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 tabular-nums"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Australia 100% Offset Account Simulator */}
                {market.mortgage.supportsOffsetAccount && (
                  <div className="p-4 rounded-xl border border-[#C8643C]/30 bg-[#C8643C]/8 dark:bg-[#E8A34F]/10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        🇦🇺 Australian 100% Offset Account Balance
                      </span>
                      <span className="text-sm font-bold text-brand-accent dark:text-[#E8A34F] tabular-nums">
                        {fmtUsd(offsetBalanceUsd, true)}
                      </span>
                    </div>
                    <input
                      aria-label="Offset account balance slider"
                      type="range"
                      min={0}
                      max={Math.round(mortgage.loanAmount * 0.5)}
                      step={10_000}
                      value={Math.min(Math.round(mortgage.loanAmount * 0.5), offsetBalanceUsd)}
                      onChange={(e) => setOffsetBalanceUsd(Number(e.target.value))}
                      className="vespera-range"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1B1B1B] dark:text-[#F3EBDD] tabular-nums">
                      <span>
                        Interest Saved: <strong className="text-brand-accent dark:text-[#E8A34F]">{fmtUsd(auOffsetSim.interestSaved, true)}</strong>
                      </span>
                      <span>
                        Time Shaved Off: <strong>{auOffsetSim.yearsSaved} yrs ({auOffsetSim.monthsSaved} mos)</strong>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Readout + Donut Chart */}
              <div className="lg:col-span-6 space-y-5">
                <div className="rounded-2xl bg-gradient-teal-forest text-[#FFFDF8] p-6 border border-[#F3EBDD]/15">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.16em] text-[#9DB4A0]">
                      {market.mortgage.supportsPiti && includePiti
                        ? t('mortgage.totalMonthlyPiti')
                        : t('mortgage.monthlyPayment')}
                    </span>
                    <span className="text-xs text-[#E8A34F] font-semibold tabular-nums">
                      {effectiveRate.toFixed(2)}% · {tenureMonths} mos
                    </span>
                  </div>
                  <p
                    data-testid="suite-monthly-payment"
                    className="mt-2 font-display text-4xl sm:text-5xl font-semibold tabular-nums"
                  >
                    {fmtUsd(displayedMonthlyHeadlineUsd)}
                    <span className="text-base font-sans font-normal text-[#9DB4A0]">
                      {' '}
                      / mo
                    </span>
                  </p>

                  {market.mortgage.supportsPiti && includePiti && (
                    <div className="mt-4 pt-3.5 border-t border-[#F3EBDD]/14 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums">
                      <div>
                        <span className="text-[#9DB4A0] block">P&amp;I</span>
                        <span className="font-semibold text-[#FFFDF8]">
                          {fmtUsd(pitiUsd.principalAndInterest)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#9DB4A0] block">{market.terminology.propertyTaxLabel}</span>
                        <span className="font-semibold text-[#FFFDF8]">
                          {fmtUsd(pitiUsd.propertyTax)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#9DB4A0] block">Insurance</span>
                        <span className="font-semibold text-[#FFFDF8]">
                          {fmtUsd(pitiUsd.homeInsurance)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#9DB4A0] block">{market.id === 'CA' ? 'Condo Fee' : 'HOA'}</span>
                        <span className="font-semibold text-[#FFFDF8]">
                          {fmtUsd(pitiUsd.hoaOrCondo)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 pt-4 border-t border-[#F3EBDD]/14 grid grid-cols-3 gap-3 text-xs tabular-nums">
                    <div>
                      <span className="text-[#9DB4A0] block">Principal</span>
                      <span className="font-semibold text-[#FFFDF8] text-sm">
                        {fmtUsd(mortgage.loanAmount, true)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9DB4A0] block">Total Interest</span>
                      <span className="font-semibold text-[#E8A34F] text-sm">
                        {fmtUsd(mortgage.totalInterest, true)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9DB4A0] block">Total Payable</span>
                      <span className="font-semibold text-[#FFFDF8] text-sm">
                        {fmtUsd(mortgage.totalPayment, true)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                  <PrincipalInterestDonut
                    loanAmountUsd={mortgage.loanAmount}
                    totalInterestUsd={mortgage.totalInterest}
                    principalRatio={mortgage.principalRatio}
                    interestRatio={mortgage.interestRatio}
                    currency={currency}
                  />
                </div>
              </div>
            </div>

            {/* Stacked Area Chart of Balance & Cumulative Interest Over Time */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F3EBDD]/45 dark:bg-[#0B2B2B]/45 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Mortgage Balance &amp; Interest Trajectory
                  </h4>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Hover any year to inspect remaining balance and cumulative interest paid.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('taxes')}
                  className="text-xs font-semibold text-brand-accent dark:text-[#E8A34F] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Estimate {market.mortgage.purchaseTax.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <BalanceStackedAreaChart
                yearlyRows={yearlySchedule}
                initialLoanUsd={mortgage.loanAmount}
                currency={currency}
              />
            </div>
          </div>
        )}

        {/* TAB 2: REGIONAL PURCHASE TAXES (UK SDLT, CA LTT, AU STAMP DUTY, EU NOTARY, US CLOSING) */}
        {activeTab === 'taxes' && (
          <MarketTaxCalculatorPanel propertyPriceUsd={propertyPriceUsd} />
        )}

        {/* TAB 3: TERM COMPARISON TABLE */}
        {activeTab === 'tenure' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Mortgage Term Comparison ({market.shortName})
                </h4>
                <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                  Longer mortgage term = lower monthly payment, but more total interest paid over the life of the loan. Click any row to apply.
                </p>
              </div>
              <span className="text-xs font-semibold text-brand-accent dark:text-[#E8A34F] tabular-nums">
                Loan: {fmtUsd(mortgage.loanAmount, true)} @ {effectiveRate.toFixed(2)}%
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
              <table className="w-full text-left text-sm min-w-[620px]">
                <thead className="bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/80 text-xs uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
                  <tr>
                    <th className="px-4 py-3.5">Term</th>
                    <th className="px-4 py-3.5">Monthly Payment</th>
                    <th className="px-4 py-3.5">Total Interest</th>
                    <th className="px-4 py-3.5">Total Repayment</th>
                    <th className="px-4 py-3.5">Highlight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10 tabular-nums">
                  {tenureComparison.map((row) => {
                    const isCurrent = Math.round(tenureMonths / 12) === row.tenureYears;
                    return (
                      <tr
                        key={row.tenureYears}
                        onClick={() => {
                          setTenureUnit('years');
                          setTenureYears(row.tenureYears);
                          setTenureMonthsInput(row.tenureYears * 12);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-[#C8643C]/10 dark:bg-[#E8A34F]/15'
                            : 'hover:bg-[#F3EBDD]/40 dark:hover:bg-[#0B2B2B]/40'
                        }`}
                      >
                        <td className="px-4 py-3.5 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                          {row.tenureYears} Years ({row.tenureMonths} mos)
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-brand-accent dark:text-[#E8A34F]">
                          {fmtUsd(row.monthlyEmi)}/mo
                        </td>
                        <td className="px-4 py-3.5 text-[#1B1B1B] dark:text-[#F3EBDD]">
                          {fmtUsd(row.totalInterest)}
                        </td>
                        <td className="px-4 py-3.5 text-[#1B1B1B] dark:text-[#F3EBDD]">
                          {fmtUsd(row.totalCost)}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          {row.isLowestEmi && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0B2B2B] dark:text-[#E8A34F]">
                              <Sparkles className="w-3.5 h-3.5" />
                              Lowest Monthly Payment
                            </span>
                          )}
                          {row.isLowestInterest && (
                            <span className="inline-flex items-center gap-1 font-semibold text-brand-accent dark:text-[#9DB4A0]">
                              <TrendingDown className="w-3.5 h-3.5" />
                              Lowest Total Interest
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: AMORTIZATION SCHEDULE */}
        {activeTab === 'amortization' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h4 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Amortization Schedule
                </h4>
                <div className="inline-flex rounded-xl bg-[#F3EBDD]/80 dark:bg-[#0B2B2B]/70 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setAmortView('yearly')}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      amortView === 'yearly'
                        ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                        : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                    }`}
                  >
                    Year-by-Year
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmortView('monthly')}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      amortView === 'monthly'
                        ? 'bg-brand-dark text-[#FFFDF8] dark:bg-brand-accent'
                        : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                    }`}
                  >
                    Month-by-Month
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="h-9 px-3 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="h-9 px-3 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="h-9 px-3 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[460px] rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
              <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
                <thead className="sticky top-0 bg-[#F3EBDD] dark:bg-[#0B2B2B] text-xs uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
                  <tr>
                    <th className="px-4 py-3">
                      {amortView === 'yearly' ? 'Year' : 'Month'}
                    </th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Principal</th>
                    <th className="px-4 py-3">Interest</th>
                    <th className="px-4 py-3">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10 tabular-nums">
                  {amortView === 'yearly'
                    ? yearlySchedule.map((row) => (
                        <tr
                          key={row.year}
                          className="hover:bg-[#F3EBDD]/35 dark:hover:bg-[#0B2B2B]/40"
                        >
                          <td className="px-4 py-2.5 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                            Year {row.year}
                          </td>
                          <td className="px-4 py-2.5">{fmtUsd(row.totalEmi)}</td>
                          <td className="px-4 py-2.5 text-[#0B2B2B] dark:text-[#9DB4A0] font-medium">
                            {fmtUsd(row.principalPaid)}
                          </td>
                          <td className="px-4 py-2.5 text-brand-accent dark:text-[#E8A34F]">
                            {fmtUsd(row.interestPaid)}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                            {fmtUsd(row.endingBalance)}
                          </td>
                        </tr>
                      ))
                    : monthlySchedule.map((row) => (
                        <tr
                          key={row.month}
                          className="hover:bg-[#F3EBDD]/35 dark:hover:bg-[#0B2B2B]/40"
                        >
                          <td className="px-4 py-2 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                            Month {row.month} (Yr {row.year})
                          </td>
                          <td className="px-4 py-2">{fmtUsd(row.emi)}</td>
                          <td className="px-4 py-2 text-[#0B2B2B] dark:text-[#9DB4A0]">
                            {fmtUsd(row.principal)}
                          </td>
                          <td className="px-4 py-2 text-brand-accent dark:text-[#E8A34F]">
                            {fmtUsd(row.interest)}
                          </td>
                          <td className="px-4 py-2 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                            {fmtUsd(row.remainingBalance)}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: PREPAYMENT SIMULATOR */}
        {activeTab === 'prepayment' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h4 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Extra Principal / Prepayment Simulator
                </h4>
                <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                  See how a single lump-sum overpayment reduces your remaining loan term and lifetime interest while keeping your monthly payment unchanged.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="prepay-amount-num"
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0]"
                  >
                    Lump-Sum Overpayment ({currency})
                  </label>
                  <input
                    id="prepay-amount-num"
                    type="number"
                    min={0}
                    step={5000}
                    value={Math.round(convertFromUsd(prepaymentAmountUsd, currency))}
                    onChange={(e) =>
                      setPrepaymentAmountUsd(
                        convertToUsd(Number(e.target.value) || 0, currency)
                      )
                    }
                    className="w-40 h-9 px-3 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-right text-sm font-semibold tabular-nums"
                  />
                </div>
                <input
                  aria-label="Overpayment amount slider"
                  type="range"
                  min={0}
                  max={Math.round(mortgage.loanAmount * 0.5)}
                  step={10_000}
                  value={Math.min(Math.round(mortgage.loanAmount * 0.5), prepaymentAmountUsd)}
                  onChange={(e) => setPrepaymentAmountUsd(Number(e.target.value))}
                  className="vespera-range"
                />
              </div>

              <div>
                <label
                  htmlFor="prepay-month-date"
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2"
                >
                  Planned Prepayment Month (Month #{prepaymentMonthIndex} of loan)
                </label>
                <input
                  id="prepay-month-date"
                  type="month"
                  value={prepaymentDateStr}
                  onChange={(e) => setPrepaymentDateStr(e.target.value)}
                  className="h-10 px-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-medium text-[#1B1B1B] dark:text-[#FFFDF8]"
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-gradient-teal-forest text-[#FFFDF8] p-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#E8A34F] font-semibold">
                Projected Savings Impact
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#FFFDF8]/8 border border-[#F3EBDD]/14">
                  <span className="text-xs text-[#9DB4A0] block">Term Reduced By</span>
                  <p className="font-display text-3xl font-semibold mt-1 tabular-nums">
                    {prepaymentResult.monthsSaved} mos
                  </p>
                  <p className="text-xs text-[#E8A34F] mt-0.5 tabular-nums">
                    ≈ {prepaymentResult.yearsSaved} years earlier
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FFFDF8]/8 border border-[#F3EBDD]/14">
                  <span className="text-xs text-[#9DB4A0] block">Interest Saved</span>
                  <p className="font-display text-3xl font-semibold text-[#E8A34F] mt-1 tabular-nums">
                    {fmtUsd(prepaymentResult.interestSaved, true)}
                  </p>
                  <p className="text-xs text-[#F3EBDD]/75 mt-0.5 tabular-nums">
                    New term: {prepaymentResult.newMonths} mos
                  </p>
                </div>
              </div>
              <dl className="space-y-2 text-xs pt-2 border-t border-[#F3EBDD]/14 tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-[#9DB4A0]">Original Total Interest</dt>
                  <dd className="font-semibold">{fmtUsd(prepaymentResult.originalTotalInterest)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9DB4A0]">Interest After Overpayment</dt>
                  <dd className="font-semibold text-[#9DB4A0]">
                    {fmtUsd(prepaymentResult.newTotalInterest)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* TAB 6: AFFORDABILITY CALCULATOR */}
        {activeTab === 'affordability' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h4 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Home Buying Affordability Calculator
                </h4>
                <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                  Calculate your safe monthly mortgage ceiling, maximum borrowing capacity, and recommended property budget.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="aff-income"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Gross Monthly Income ({currConfig.symbol.trim()})
                  </label>
                  <input
                    id="aff-income"
                    type="number"
                    min={0}
                    step={1000}
                    value={Math.round(convertFromUsd(monthlyIncomeUsd, currency))}
                    onChange={(e) =>
                      setMonthlyIncomeUsd(
                        convertToUsd(Number(e.target.value) || 0, currency)
                      )
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="aff-existing"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Existing Monthly Debts ({currConfig.symbol.trim()})
                  </label>
                  <input
                    id="aff-existing"
                    type="number"
                    min={0}
                    step={500}
                    value={Math.round(convertFromUsd(existingDebtsUsd, currency))}
                    onChange={(e) =>
                      setExistingDebtsUsd(
                        convertToUsd(Number(e.target.value) || 0, currency)
                      )
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3.5">
                <div>
                  <label
                    htmlFor="aff-expenses"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Living Expenses ({currConfig.symbol.trim()})
                  </label>
                  <input
                    id="aff-expenses"
                    type="number"
                    min={0}
                    step={500}
                    value={Math.round(convertFromUsd(monthlyExpensesUsd, currency))}
                    onChange={(e) =>
                      setMonthlyExpensesUsd(
                        convertToUsd(Number(e.target.value) || 0, currency)
                      )
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="aff-dp"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    {market.terminology.downPaymentLabel} (%)
                  </label>
                  <input
                    id="aff-dp"
                    type="number"
                    min={10}
                    max={70}
                    value={affordDownPct}
                    onChange={(e) =>
                      setAffordDownPct(Math.max(10, Math.min(70, Number(e.target.value) || 20)))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="aff-tenure"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Term (Years)
                  </label>
                  <input
                    id="aff-tenure"
                    type="number"
                    min={5}
                    max={35}
                    value={affordTenureYears}
                    onChange={(e) =>
                      setAffordTenureYears(Math.max(5, Math.min(35, Number(e.target.value) || 25)))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-gradient-teal-forest text-[#FFFDF8] p-6 space-y-5">
              <div>
                <span className="text-xs uppercase tracking-[0.16em] text-[#9DB4A0]">
                  Maximum Mortgage Eligibility
                </span>
                <p className="font-display text-4xl font-semibold mt-1 tabular-nums">
                  {fmtUsd(affordability.maxLoanEligibility, true)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div className="p-3.5 rounded-xl bg-[#FFFDF8]/8 border border-[#F3EBDD]/12">
                  <span className="text-[#9DB4A0] block">Safe Monthly Payment</span>
                  <span className="font-semibold text-base text-[#E8A34F]">
                    {fmtUsd(affordability.maxMonthlyEmi)}/mo
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF8]/8 border border-[#F3EBDD]/12">
                  <span className="text-[#9DB4A0] block">Recommended Budget Range</span>
                  <span className="font-semibold text-base text-[#FFFDF8]">
                    {fmtUsd(affordability.conservativeBudget, true)} –{' '}
                    {fmtUsd(affordability.recommendedBudget, true)}
                  </span>
                </div>
              </div>

              <Link
                href={`/buy?maxPrice=${Math.max(250_000, Math.round(affordability.recommendedBudget))}`}
                className="w-full h-12 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-md"
              >
                <span>Show Properties Within My Budget</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* TAB 7: MARKET LENDER COMPARISON + PRE-APPROVAL LEAD FORM */}
        {activeTab === 'lenders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  {market.flag} {market.name} Mortgage Lender Comparison
                </h4>
                <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                  Live monthly payment comparison for a{' '}
                  <strong className="text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {fmtUsd(mortgage.loanAmount, true)}
                  </strong>{' '}
                  mortgage over {Math.round(tenureMonths / 12)} years.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
              <table className="w-full text-left text-sm min-w-[740px]">
                <thead className="bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/80 text-xs uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
                  <tr>
                    <th className="px-4 py-3.5">Lender &amp; Program</th>
                    <th className="px-4 py-3.5">Rate</th>
                    <th className="px-4 py-3.5">Arrangement Fee</th>
                    <th className="px-4 py-3.5">Max Term</th>
                    <th className="px-4 py-3.5">Monthly Payment</th>
                    <th className="px-4 py-3.5 text-right">Pre-Approval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10">
                  {market.lenders.map((lender) => {
                    const lenderRate =
                      market.mortgage.supportsFixedTracker &&
                      ukRateType === 'tracker' &&
                      lender.trackerRate
                        ? lender.trackerRate
                        : lender.interestRate;
                    const lenderMonths = Math.min(
                      tenureMonths,
                      lender.maxTenureYears * 12
                    );
                    const monthlyPmt = calculateRawEmi(
                      mortgage.loanAmount,
                      lenderRate,
                      lenderMonths
                    );
                    const feeUsd =
                      (mortgage.loanAmount * lender.processingFeePercent) / 100;
                    return (
                      <tr
                        key={lender.id}
                        className="hover:bg-[#F3EBDD]/35 dark:hover:bg-[#0B2B2B]/40"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="w-10 h-10 rounded-xl bg-brand-dark text-[#E8A34F] text-[11px] font-bold flex items-center justify-center shrink-0">
                              {lender.shortCode}
                            </span>
                            <div>
                              <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                                {lender.bankName}
                              </p>
                              <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                                {lender.programName} · {lender.prepaymentPolicy}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-brand-accent dark:text-[#E8A34F] tabular-nums">
                          {lenderRate.toFixed(2)}%
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums text-[#1B1B1B] dark:text-[#F3EBDD]">
                          {lender.processingFeePercent > 0
                            ? `${lender.processingFeePercent}% (${fmtUsd(feeUsd, true)})`
                            : 'Zero fee'}
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums">
                          Up to {lender.maxTenureYears} yrs
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                          {fmtUsd(monthlyPmt)}/mo
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              openLoanModal({
                                bankName: lender.bankName,
                                interestRate: lenderRate,
                                propertyId,
                                propertyTitle,
                                loanAmountUsd: mortgage.loanAmount,
                                monthlyEmiUsd: monthlyPmt,
                              })
                            }
                            className="h-9 px-3.5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            {t('mortgage.applyPreApproval')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
