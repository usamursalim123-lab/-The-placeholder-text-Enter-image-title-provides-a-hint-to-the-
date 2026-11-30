'use client';

import React, { useMemo, useState } from 'react';
import { Calculator, Info, Landmark } from 'lucide-react';
import {
  calculateAustraliaStampDuty,
  calculateCanadaLtt,
  calculateEditableClosingCosts,
  calculateUkSdlt,
  type AuState,
} from '@/lib/marketTaxes';
import { convertFromUsd, formatAmountInCurrency } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';

interface MarketTaxCalculatorPanelProps {
  propertyPriceUsd: number;
}

export default function MarketTaxCalculatorPanel({
  propertyPriceUsd,
}: MarketTaxCalculatorPanelProps) {
  const { market, currency } = usePortalStore();
  const priceLocal = convertFromUsd(propertyPriceUsd, currency);
  const taxCfg = market.mortgage.purchaseTax;

  // UK SDLT state
  const [ukBuyerType, setUkBuyerType] = useState<'standard' | 'first-time' | 'additional'>('standard');
  const [ukNonResident, setUkNonResident] = useState(false);

  // Canada LTT state
  const [caToronto, setCaToronto] = useState(true);
  const [caFirstTime, setCaFirstTime] = useState(false);

  // Australia Stamp Duty state
  const [auState, setAuState] = useState<AuState>('NSW');
  const [auFirstHome, setAuFirstHome] = useState(false);

  // Editable EU / US closing rates (keyed by market.id when edited)
  const [rateOverrides, setRateOverrides] = useState<
    Record<
      string,
      {
        transferTaxRatePct?: number;
        notaryFeePct?: number;
        registrationFeePct?: number;
        agencyFeePct?: number;
      }
    >
  >({});

  const currentOverride = rateOverrides[market.id] ?? {};
  const transferRate =
    currentOverride.transferTaxRatePct ?? taxCfg.transferTaxRatePct;
  const notaryRate = currentOverride.notaryFeePct ?? taxCfg.notaryFeePct;
  const regRate = currentOverride.registrationFeePct ?? taxCfg.registrationFeePct;
  const agencyRate = currentOverride.agencyFeePct ?? (taxCfg.agencyFeePct ?? 0);

  const setOverrideField = (
    field: 'transferTaxRatePct' | 'notaryFeePct' | 'registrationFeePct' | 'agencyFeePct',
    value: number
  ) => {
    setRateOverrides((prev) => ({
      ...prev,
      [market.id]: {
        ...(prev[market.id] ?? {}),
        [field]: Math.max(0, Math.min(25, value)),
      },
    }));
  };

  const estimate = useMemo(() => {
    switch (market.mortgage.taxCalculatorType) {
      case 'UK_SDLT':
        return calculateUkSdlt({
          priceGbp: priceLocal,
          buyerType: ukBuyerType,
          nonUkResident: ukNonResident,
        });
      case 'CA_LTT':
        return calculateCanadaLtt({
          priceCad: priceLocal,
          includeTorontoMunicipal: caToronto,
          firstTimeBuyer: caFirstTime,
        });
      case 'AU_STAMP_DUTY':
        return calculateAustraliaStampDuty({
          priceAud: priceLocal,
          state: auState,
          firstHomeBuyer: auFirstHome,
        });
      case 'EU_NOTARY_TAX':
      case 'US_CLOSING':
      default:
        return calculateEditableClosingCosts({
          priceLocal,
          transferTaxRatePct: transferRate,
          notaryFeePct: notaryRate,
          registrationFeePct: regRate,
          agencyFeePct: agencyRate,
          label: taxCfg.label,
          notes: taxCfg.notes,
        });
    }
  }, [
    market.mortgage.taxCalculatorType,
    priceLocal,
    ukBuyerType,
    ukNonResident,
    caToronto,
    caFirstTime,
    auState,
    auFirstHome,
    transferRate,
    notaryRate,
    regRate,
    agencyRate,
    taxCfg.label,
    taxCfg.notes,
  ]);

  const fmt = (val: number) =>
    formatAmountInCurrency(val, currency, { locale: market.locale });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-accent dark:text-[#E8A34F] flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5" />
            <span>
              {market.flag} {market.name} · Regional Purchase Taxes &amp; Closing Costs
            </span>
          </p>
          <h4 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
            {taxCfg.label}
          </h4>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">Property Purchase Price</p>
          <p className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
            {fmt(priceLocal)}
          </p>
        </div>
      </div>

      {/* Market-Specific Interactive Controls */}
      {market.mortgage.taxCalculatorType === 'UK_SDLT' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mb-2">
              Buyer Status (England &amp; NI Residential SDLT)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'standard', label: 'Standard' },
                  { id: 'first-time', label: 'First-Time' },
                  { id: 'additional', label: 'Additional (+5%)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setUkBuyerType(opt.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    ukBuyerType === opt.id
                      ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                      : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/16 cursor-pointer self-end">
            <span className="text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD]">
              Non-UK Resident Buyer (+2% SDLT surcharge)
            </span>
            <input
              type="checkbox"
              checked={ukNonResident}
              onChange={(e) => setUkNonResident(e.target.checked)}
              className="w-4 h-4 accent-[#C8643C] cursor-pointer"
            />
          </label>
        </div>
      )}

      {market.mortgage.taxCalculatorType === 'CA_LTT' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/16 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                Include Toronto Municipal LTT
              </p>
              <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                Applies to properties inside City of Toronto boundaries
              </p>
            </div>
            <input
              type="checkbox"
              checked={caToronto}
              onChange={(e) => setCaToronto(e.target.checked)}
              className="w-4 h-4 accent-[#C8643C] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/16 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                First-Time Home Buyer Rebate
              </p>
              <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                Up to CA$4,000 Ontario + CA$4,475 Toronto rebate
              </p>
            </div>
            <input
              type="checkbox"
              checked={caFirstTime}
              onChange={(e) => setCaFirstTime(e.target.checked)}
              className="w-4 h-4 accent-[#C8643C] cursor-pointer"
            />
          </label>
        </div>
      )}

      {market.mortgage.taxCalculatorType === 'AU_STAMP_DUTY' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mb-2">
              Australian State / Territory
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['NSW', 'VIC', 'QLD'] as AuState[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAuState(st)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                    auState === st
                      ? 'bg-brand-dark text-[#FFFDF8] border-[#0B2B2B] dark:bg-brand-accent dark:border-[#C8643C]'
                      : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/16 cursor-pointer self-end">
            <div>
              <p className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                First Home Buyer Concession &amp; Grant Info
              </p>
              <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                Exemptions up to A$800k (NSW) + A$10k FHOG on new builds
              </p>
            </div>
            <input
              type="checkbox"
              checked={auFirstHome}
              onChange={(e) => setAuFirstHome(e.target.checked)}
              className="w-4 h-4 accent-[#C8643C] cursor-pointer"
            />
          </label>
        </div>
      )}

      {(market.mortgage.taxCalculatorType === 'EU_NOTARY_TAX' ||
        market.mortgage.taxCalculatorType === 'US_CLOSING') && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
              Transfer / Purchase Tax (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="20"
              value={transferRate}
              onChange={(e) =>
                setOverrideField('transferTaxRatePct', Number(e.target.value))
              }
              className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
              Notary / Title Legal (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={notaryRate}
              onChange={(e) =>
                setOverrideField('notaryFeePct', Number(e.target.value))
              }
              className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
              Registry / Recording (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={regRate}
              onChange={(e) =>
                setOverrideField('registrationFeePct', Number(e.target.value))
              }
              className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
              Buyer Agent Fee (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="8"
              value={agencyRate}
              onChange={(e) =>
                setOverrideField('agencyFeePct', Number(e.target.value))
              }
              className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm font-semibold tabular-nums"
            />
          </div>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-gradient-teal-forest text-[#FFFDF8]">
          <p className="text-xs text-[#9DB4A0]">{estimate.primaryTaxLabel}</p>
          <p className="font-display text-2xl sm:text-3xl font-semibold mt-1 tabular-nums">
            {fmt(estimate.primaryTax)}
          </p>
          <p className="text-[11px] text-[#E8A34F] mt-1 tabular-nums">
            Effective rate: {estimate.effectiveRatePct.toFixed(2)}%
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
            {estimate.additionalFeesLabel}
          </p>
          <p className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1 tabular-nums">
            {fmt(estimate.additionalFees)}
          </p>
          {estimate.rebateOrRelief > 0 && (
            <p className="text-[11px] font-semibold text-brand-accent dark:text-[#E8A34F] mt-1">
              Relief / Rebate Saved: {fmt(estimate.rebateOrRelief)}
            </p>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
            Total Upfront Taxes &amp; Closing
          </p>
          <p className="font-display text-2xl font-semibold text-brand-accent dark:text-[#E8A34F] mt-1 tabular-nums">
            {fmt(estimate.totalUpfrontCost)}
          </p>
          <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
            In addition to deposit / down payment
          </p>
        </div>
      </div>

      {/* Band / Line Item Breakdown Table */}
      {estimate.bands.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/75 uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
              <tr>
                <th className="px-4 py-2.5">Tax Bracket / Closing Component</th>
                <th className="px-4 py-2.5">Rate</th>
                <th className="px-4 py-2.5 text-right">Estimated Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10 tabular-nums">
              {estimate.bands.map((b) => (
                <tr key={b.bandLabel}>
                  <td className="px-4 py-2.5 font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {b.bandLabel}
                  </td>
                  <td className="px-4 py-2.5 text-[#6B6B6B] dark:text-[#9DB4A0]">
                    {b.ratePct.toFixed(2)}%
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {fmt(b.taxAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="flex items-start gap-2 text-xs text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
        <Info className="w-4 h-4 text-brand-accent dark:text-[#E8A34F] shrink-0 mt-0.5" />
        <span>
          <Calculator className="w-3.5 h-3.5 inline mr-1 opacity-70" />
          {estimate.summaryNote}
        </span>
      </p>
    </div>
  );
}
