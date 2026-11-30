import { calculateRawEmi } from './mortgage';

/**
 * PITI Monthly Housing Breakdown (US & Canada)
 * Principal & Interest + Property Tax + Home Insurance + HOA / Condo Fees
 */
export interface PitiInput {
  propertyPriceLocal: number;
  monthlyPrincipalAndInterestLocal: number;
  annualPropertyTaxRatePct: number;
  annualHomeInsuranceLocal: number;
  monthlyHoaOrCondoLocal: number;
}

export interface PitiBreakdown {
  principalAndInterest: number;
  propertyTax: number;
  homeInsurance: number;
  hoaOrCondo: number;
  totalMonthlyPayment: number;
}

export function calculatePitiBreakdown(input: PitiInput): PitiBreakdown {
  const pi = Math.max(0, input.monthlyPrincipalAndInterestLocal);
  const propertyTax =
    (Math.max(0, input.propertyPriceLocal) *
      Math.max(0, input.annualPropertyTaxRatePct)) /
    100 /
    12;
  const homeInsurance = Math.max(0, input.annualHomeInsuranceLocal) / 12;
  const hoaOrCondo = Math.max(0, input.monthlyHoaOrCondoLocal);
  return {
    principalAndInterest: pi,
    propertyTax,
    homeInsurance,
    hoaOrCondo,
    totalMonthlyPayment: pi + propertyTax + homeInsurance + hoaOrCondo,
  };
}

/**
 * Australia Offset Account Simulation
 * Models interest and term reduction when holding a steady balance in a 100% offset account.
 */
export interface OffsetSimulationResult {
  originalMonths: number;
  newMonths: number;
  monthsSaved: number;
  yearsSaved: number;
  originalTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
}

export function simulateOffsetAccount(
  loanAmountLocal: number,
  annualInterestRate: number,
  tenureMonths: number,
  offsetBalanceLocal: number
): OffsetSimulationResult {
  const P = Math.max(0, loanAmountLocal);
  const n = Math.max(1, Math.round(tenureMonths));
  const r = Math.max(0, annualInterestRate) / 12 / 100;
  const offset = Math.max(0, offsetBalanceLocal);

  if (P === 0) {
    return {
      originalMonths: 0,
      newMonths: 0,
      monthsSaved: 0,
      yearsSaved: 0,
      originalTotalInterest: 0,
      newTotalInterest: 0,
      interestSaved: 0,
    };
  }

  const payment = calculateRawEmi(P, annualInterestRate, n);
  const originalTotalInterest = Math.max(0, payment * n - P);

  if (offset <= 0 || r === 0) {
    return {
      originalMonths: n,
      newMonths: n,
      monthsSaved: 0,
      yearsSaved: 0,
      originalTotalInterest,
      newTotalInterest: originalTotalInterest,
      interestSaved: 0,
    };
  }

  let balance = P;
  let newTotalInterest = 0;
  let newMonths = 0;

  for (let m = 1; m <= n && balance > 0.01; m++) {
    const effectivePrincipal = Math.max(0, balance - offset);
    const interest = effectivePrincipal * r;
    let principalPaid = payment - interest;
    if (principalPaid >= balance) {
      principalPaid = balance;
    }
    balance = Math.max(0, balance - principalPaid);
    newTotalInterest += interest;
    newMonths = m;
  }

  const monthsSaved = Math.max(0, n - newMonths);
  return {
    originalMonths: n,
    newMonths,
    monthsSaved,
    yearsSaved: Number((monthsSaved / 12).toFixed(1)),
    originalTotalInterest,
    newTotalInterest,
    interestSaved: Math.max(0, originalTotalInterest - newTotalInterest),
  };
}

/**
 * UK Stamp Duty Land Tax (SDLT) — England & Northern Ireland Residential Rates (GBP)
 */
export interface UkSdltInput {
  priceGbp: number;
  buyerType: 'standard' | 'first-time' | 'additional';
  nonUkResident?: boolean;
}

export interface TaxBandBreakdown {
  bandLabel: string;
  ratePct: number;
  taxAmount: number;
}

export interface PurchaseTaxEstimate {
  primaryTaxLabel: string;
  primaryTax: number;
  additionalFeesLabel: string;
  additionalFees: number;
  rebateOrRelief: number;
  totalUpfrontCost: number;
  effectiveRatePct: number;
  bands: TaxBandBreakdown[];
  summaryNote: string;
}

function computeProgressiveBands(
  price: number,
  brackets: Array<{ upTo: number; rate: number; label: string }>
): { total: number; bands: TaxBandBreakdown[] } {
  let prev = 0;
  let total = 0;
  const bands: TaxBandBreakdown[] = [];

  for (const b of brackets) {
    if (price <= prev) break;
    const taxable = Math.min(price, b.upTo) - prev;
    if (taxable > 0) {
      const tax = taxable * (b.rate / 100);
      total += tax;
      bands.push({
        bandLabel: b.label,
        ratePct: b.rate,
        taxAmount: tax,
      });
    }
    prev = b.upTo;
  }
  return { total, bands };
}

export function calculateUkSdlt(input: UkSdltInput): PurchaseTaxEstimate {
  const price = Math.max(0, input.priceGbp);
  const nonResSurcharge = input.nonUkResident ? 2 : 0;
  const addSurcharge = input.buyerType === 'additional' ? 5 : 0;

  let brackets: Array<{ upTo: number; rate: number; label: string }>;
  let note: string;
  let relief = 0;

  if (input.buyerType === 'first-time' && price <= 500_000) {
    brackets = [
      { upTo: 300_000, rate: 0 + nonResSurcharge, label: 'Up to £300,000' },
      { upTo: 500_000, rate: 5 + nonResSurcharge, label: '£300,001 – £500,000' },
    ];
    const standardEquiv = calculateUkSdlt({
      priceGbp: price,
      buyerType: 'standard',
      nonUkResident: input.nonUkResident,
    }).primaryTax;
    const ftb = computeProgressiveBands(price, brackets);
    relief = Math.max(0, standardEquiv - ftb.total);
    note =
      'First-Time Buyer relief applied (0% up to £300k, 5% on £300k–£500k; relief unavailable above £500k).';
  } else {
    const extra = addSurcharge + nonResSurcharge;
    brackets = [
      { upTo: 125_000, rate: 0 + extra, label: 'Up to £125,000' },
      { upTo: 250_000, rate: 2 + extra, label: '£125,001 – £250,000' },
      { upTo: 925_000, rate: 5 + extra, label: '£250,001 – £925,000' },
      { upTo: 1_500_000, rate: 10 + extra, label: '£925,001 – £1.5M' },
      { upTo: Infinity, rate: 12 + extra, label: 'Over £1.5M' },
    ];
    note =
      input.buyerType === 'additional'
        ? 'Includes the 5% Additional Dwelling surcharge across all residential SDLT bands.'
        : input.buyerType === 'first-time'
          ? 'Property exceeds the £500,000 First-Time Buyer cap; standard residential SDLT rates apply.'
          : 'Standard England & Northern Ireland progressive residential SDLT bands.';
  }

  const { total, bands } = computeProgressiveBands(price, brackets);
  const legalAndRegistry = Math.min(4500, Math.max(1200, price * 0.0025));
  const totalUpfront = total + legalAndRegistry;

  return {
    primaryTaxLabel: 'Stamp Duty (SDLT)',
    primaryTax: total,
    additionalFeesLabel: 'Solicitor & Land Registry Est.',
    additionalFees: legalAndRegistry,
    rebateOrRelief: relief,
    totalUpfrontCost: totalUpfront,
    effectiveRatePct: price > 0 ? (total / price) * 100 : 0,
    bands,
    summaryNote: note,
  };
}

/**
 * Canada Land Transfer Tax (Ontario Provincial + Optional Toronto Municipal + First-Time Buyer Rebate)
 */
export interface CanadaLttInput {
  priceCad: number;
  includeTorontoMunicipal: boolean;
  firstTimeBuyer: boolean;
}

export function calculateCanadaLtt(input: CanadaLttInput): PurchaseTaxEstimate {
  const price = Math.max(0, input.priceCad);
  const ontarioBrackets = [
    { upTo: 55_000, rate: 0.5, label: 'Up to CA$55,000' },
    { upTo: 250_000, rate: 1.0, label: 'CA$55,001 – CA$250,000' },
    { upTo: 400_000, rate: 1.5, label: 'CA$250,001 – CA$400,000' },
    { upTo: 2_000_000, rate: 2.0, label: 'CA$400,001 – CA$2,000,000' },
    { upTo: Infinity, rate: 2.5, label: 'Over CA$2,000,000' },
  ];

  const prov = computeProgressiveBands(price, ontarioBrackets);
  let municipalTax = 0;
  if (input.includeTorontoMunicipal) {
    municipalTax = computeProgressiveBands(price, ontarioBrackets).total;
  }

  const provRebate = input.firstTimeBuyer ? Math.min(4_000, prov.total) : 0;
  const muniRebate =
    input.firstTimeBuyer && input.includeTorontoMunicipal
      ? Math.min(4_475, municipalTax)
      : 0;
  const totalRebate = provRebate + muniRebate;

  const netTax = Math.max(0, prov.total + municipalTax - totalRebate);
  const legalAndTitle = Math.min(3500, Math.max(1400, price * 0.002));

  return {
    primaryTaxLabel: input.includeTorontoMunicipal
      ? 'Provincial + Toronto LTT (Net)'
      : 'Provincial Land Transfer Tax (Net)',
    primaryTax: netTax,
    additionalFeesLabel: 'Legal & Title Insurance Est.',
    additionalFees: legalAndTitle,
    rebateOrRelief: totalRebate,
    totalUpfrontCost: netTax + legalAndTitle,
    effectiveRatePct: price > 0 ? (netTax / price) * 100 : 0,
    bands: prov.bands,
    summaryNote: input.firstTimeBuyer
      ? `Includes up to CA$4,000 Ontario rebate${input.includeTorontoMunicipal ? ' + CA$4,475 Toronto municipal rebate' : ''}.`
      : 'Progressive Ontario Land Transfer Tax brackets (toggle Toronto Municipal LTT if purchasing inside City of Toronto).',
  };
}

/**
 * Australia Transfer (Stamp) Duty Calculator — NSW / VIC / QLD + First Home Buyer Relief
 */
export type AuState = 'NSW' | 'VIC' | 'QLD';

export interface AustraliaStampDutyInput {
  priceAud: number;
  state: AuState;
  firstHomeBuyer: boolean;
}

export function calculateAustraliaStampDuty(
  input: AustraliaStampDutyInput
): PurchaseTaxEstimate {
  const price = Math.max(0, input.priceAud);

  const stateBrackets: Record<
    AuState,
    Array<{ upTo: number; rate: number; label: string }>
  > = {
    NSW: [
      { upTo: 17_000, rate: 1.25, label: 'Up to A$17,000' },
      { upTo: 36_000, rate: 1.5, label: 'A$17,001 – A$36,000' },
      { upTo: 97_000, rate: 1.75, label: 'A$36,001 – A$97,000' },
      { upTo: 364_000, rate: 3.5, label: 'A$97,001 – A$364,000' },
      { upTo: 1_212_000, rate: 4.5, label: 'A$364,001 – A$1,212,000' },
      { upTo: 3_636_000, rate: 5.5, label: 'A$1,212,001 – A$3,636,000' },
      { upTo: Infinity, rate: 7.0, label: 'Over A$3,636,000' },
    ],
    VIC: [
      { upTo: 25_000, rate: 1.4, label: 'Up to A$25,000' },
      { upTo: 130_000, rate: 2.4, label: 'A$25,001 – A$130,000' },
      { upTo: 960_000, rate: 5.5, label: 'A$130,001 – A$960,000' },
      { upTo: 2_000_000, rate: 5.5, label: 'A$960,001 – A$2,000,000' },
      { upTo: Infinity, rate: 6.5, label: 'Over A$2,000,000' },
    ],
    QLD: [
      { upTo: 5_000, rate: 0, label: 'Up to A$5,000' },
      { upTo: 75_000, rate: 1.5, label: 'A$5,001 – A$75,000' },
      { upTo: 540_000, rate: 3.5, label: 'A$75,001 – A$540,000' },
      { upTo: 1_000_000, rate: 4.5, label: 'A$540,001 – A$1,000,000' },
      { upTo: Infinity, rate: 5.75, label: 'Over A$1,000,000' },
    ],
  };

  const raw = computeProgressiveBands(price, stateBrackets[input.state]);
  let relief = 0;
  let note = `${input.state} progressive residential transfer (stamp) duty schedule.`;

  if (input.firstHomeBuyer) {
    const fullExemptionCap =
      input.state === 'NSW' ? 800_000 : input.state === 'VIC' ? 600_000 : 700_000;
    const concessionCap =
      input.state === 'NSW' ? 1_000_000 : input.state === 'VIC' ? 750_000 : 800_000;

    if (price <= fullExemptionCap) {
      relief = raw.total;
      note = `Eligible for full ${input.state} First Home Buyer stamp duty exemption (under A$${(fullExemptionCap / 1000).toFixed(0)}k) plus potential A$10,000 FHOG on eligible new builds.`;
    } else if (price <= concessionCap) {
      const ratio =
        (concessionCap - price) / (concessionCap - fullExemptionCap);
      relief = raw.total * Math.max(0, Math.min(1, ratio));
      note = `Partial ${input.state} First Home Buyer concession applied (sliding scale up to A$${(concessionCap / 1000).toFixed(0)}k).`;
    } else {
      note = `Exceeds ${input.state} First Home Buyer exemption threshold (A$${(concessionCap / 1000).toFixed(0)}k); standard duty applies.`;
    }
  }

  const netDuty = Math.max(0, raw.total - relief);
  const conveyancingAndReg = 2_400;

  return {
    primaryTaxLabel: `${input.state} Stamp Duty (Net)`,
    primaryTax: netDuty,
    additionalFeesLabel: 'Conveyancing & Title Registration',
    additionalFees: conveyancingAndReg,
    rebateOrRelief: relief,
    totalUpfrontCost: netDuty + conveyancingAndReg,
    effectiveRatePct: price > 0 ? (netDuty / price) * 100 : 0,
    bands: raw.bands,
    summaryNote: note,
  };
}

/**
 * EU & US Editable Purchase Tax / Notary / Closing Cost Calculator
 */
export interface EditableClosingTaxInput {
  priceLocal: number;
  transferTaxRatePct: number;
  notaryFeePct: number;
  registrationFeePct: number;
  agencyFeePct?: number;
  label: string;
  notes: string;
}

export function calculateEditableClosingCosts(
  input: EditableClosingTaxInput
): PurchaseTaxEstimate {
  const price = Math.max(0, input.priceLocal);
  const transferTax = price * (Math.max(0, input.transferTaxRatePct) / 100);
  const notary = price * (Math.max(0, input.notaryFeePct) / 100);
  const registration = price * (Math.max(0, input.registrationFeePct) / 100);
  const agency = price * (Math.max(0, input.agencyFeePct ?? 0) / 100);

  const bands: TaxBandBreakdown[] = [
    {
      bandLabel: 'Purchase / Transfer Tax',
      ratePct: input.transferTaxRatePct,
      taxAmount: transferTax,
    },
    {
      bandLabel: 'Notary / Legal Conveyancing',
      ratePct: input.notaryFeePct,
      taxAmount: notary,
    },
    {
      bandLabel: 'Land Registry / Recording',
      ratePct: input.registrationFeePct,
      taxAmount: registration,
    },
  ];
  if ((input.agencyFeePct ?? 0) > 0) {
    bands.push({
      bandLabel: 'Buyer Agency Commission',
      ratePct: input.agencyFeePct ?? 0,
      taxAmount: agency,
    });
  }

  const additionalFees = notary + registration + agency;
  const totalUpfront = transferTax + additionalFees;

  return {
    primaryTaxLabel: 'Purchase / Transfer Tax',
    primaryTax: transferTax,
    additionalFeesLabel: 'Notary, Registry & Fees',
    additionalFees,
    rebateOrRelief: 0,
    totalUpfrontCost: totalUpfront,
    effectiveRatePct: price > 0 ? (totalUpfront / price) * 100 : 0,
    bands,
    summaryNote: input.notes,
  };
}
