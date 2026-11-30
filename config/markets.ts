export type MarketId =
  | 'US'
  | 'CA'
  | 'UK'
  | 'AU'
  | 'DE'
  | 'FR'
  | 'ES'
  | 'IT'
  | 'NL';

export type SupportedCurrency = 'USD' | 'CAD' | 'GBP' | 'AUD' | 'EUR';
export type AreaUnit = 'sqft' | 'sqm';
export type RentPeriod = 'month' | 'week';
export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de';
export type TaxCalculatorType =
  | 'US_CLOSING'
  | 'CA_LTT'
  | 'UK_SDLT'
  | 'AU_STAMP_DUTY'
  | 'EU_NOTARY_TAX';

export interface MarketLender {
  id: string;
  bankName: string;
  shortCode: string;
  programName: string;
  interestRate: number;
  trackerRate?: number;
  processingFeePercent: number;
  maxTenureYears: number;
  prepaymentPolicy: string;
  turnaroundDays: string;
  supportsOffset?: boolean;
}

export interface MarketPurchaseTaxConfig {
  label: string;
  transferTaxRatePct: number;
  notaryFeePct: number;
  registrationFeePct: number;
  agencyFeePct?: number;
  firstHomeBuyerExemptionCapLocal?: number;
  firstHomeBuyerGrantLocal?: number;
  editableRates: boolean;
  notes: string;
}

export interface MarketMortgageConfig {
  defaultRate: number;
  minRate: number;
  maxRate: number;
  defaultDownPaymentPercent: number;
  defaultTenureYears: number;
  tenureOptions: number[];
  supportsPiti: boolean;
  supportsFixedTracker: boolean;
  supportsOffsetAccount: boolean;
  baseRatePct?: number;
  defaultPropertyTaxRatePct: number;
  defaultHomeInsuranceAnnualUsd: number;
  defaultHoaMonthlyUsd: number;
  taxCalculatorType: TaxCalculatorType;
  purchaseTax: MarketPurchaseTaxConfig;
}

export interface MarketTerminology {
  openHouse: string;
  bookViewing: string;
  bookViewingCta: string;
  propertyTaxLabel: string;
  hoaLabel: string;
  postalCodeLabel: string;
  agentLabel: string;
  soldLabel: string;
  downPaymentLabel: string;
  tenureLabel: string;
  listingIdLabel: string;
}

export interface MarketLegalConfig {
  gdprApplicable: boolean;
  ukGdprApplicable: boolean;
  ccpaApplicable: boolean;
  fairHousingApplicable: boolean;
  regulatorName: string;
  defaultLicenseNumber: string;
  brokerageDisclosure: string;
  equalOpportunityStatement?: string;
}

export interface MarketProfile {
  id: MarketId;
  name: string;
  shortName: string;
  regionGroup: 'North America' | 'United Kingdom' | 'Australia' | 'Europe';
  flag: string;
  currency: SupportedCurrency;
  locale: string;
  defaultLanguage: SupportedLanguage;
  defaultAreaUnit: AreaUnit;
  rentPeriod: RentPeriod;
  phonePlaceholder: string;
  addressFormatHint: string;
  mapCenter: { lat: number; lng: number; zoom: number };
  featuredCities: string[];
  terminology: MarketTerminology;
  mortgage: MarketMortgageConfig;
  lenders: MarketLender[];
  listingFilterSchema:
    | 'US'
    | 'CA'
    | 'UK'
    | 'AU'
    | 'EU';
  legal: MarketLegalConfig;
}

/**
 * SINGLE-SETTING WHITE-LABEL SWITCH
 * Change DEFAULT_MARKET_ID to switch the entire portal's default country profile
 * (currency, units, terminology, filters, mortgage rules, legal disclosures, map center).
 */
export const DEFAULT_MARKET_ID: MarketId = 'US';

export const MARKETS: Record<MarketId, MarketProfile> = {
  US: {
    id: 'US',
    name: 'United States',
    shortName: 'USA',
    regionGroup: 'North America',
    flag: '🇺🇸',
    currency: 'USD',
    locale: 'en-US',
    defaultLanguage: 'en',
    defaultAreaUnit: 'sqft',
    rentPeriod: 'month',
    phonePlaceholder: '+1 (212) 555-0194',
    addressFormatHint: 'Street, City, State ZIP',
    mapCenter: { lat: 39.8283, lng: -98.5795, zoom: 4 },
    featuredCities: ['Malibu', 'New York', 'Miami', 'Aspen', 'San Francisco', 'Austin'],
    terminology: {
      openHouse: 'Open House',
      bookViewing: 'Schedule a Showing',
      bookViewingCta: 'Schedule Private Showing',
      propertyTaxLabel: 'Property Tax',
      hoaLabel: 'HOA / Common Charges',
      postalCodeLabel: 'ZIP Code',
      agentLabel: 'Licensed Real Estate Broker',
      soldLabel: 'Sold',
      downPaymentLabel: 'Down Payment',
      tenureLabel: 'Loan Term',
      listingIdLabel: 'MLS #',
    },
    mortgage: {
      defaultRate: 6.65,
      minRate: 3.5,
      maxRate: 12.0,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 30,
      tenureOptions: [15, 20, 25, 30],
      supportsPiti: true,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 1.15,
      defaultHomeInsuranceAnnualUsd: 3600,
      defaultHoaMonthlyUsd: 650,
      taxCalculatorType: 'US_CLOSING',
      purchaseTax: {
        label: 'US Closing Costs & Transfer Tax',
        transferTaxRatePct: 1.0,
        notaryFeePct: 0.45,
        registrationFeePct: 0.35,
        editableRates: true,
        notes: 'Includes estimated state/county transfer tax, title insurance, and escrow recording.',
      },
    },
    lenders: [
      {
        id: 'us-chase',
        bankName: 'Chase Private Client Mortgage',
        shortCode: 'CHASE',
        programName: '30-Yr Conforming & Jumbo Fixed',
        interestRate: 6.45,
        processingFeePercent: 0.5,
        maxTenureYears: 30,
        prepaymentPolicy: 'No prepayment penalty',
        turnaroundDays: '14–21 days',
      },
      {
        id: 'us-bofa',
        bankName: 'Bank of America Premier',
        shortCode: 'BOFA',
        programName: 'Preferred Rewards Jumbo',
        interestRate: 6.55,
        processingFeePercent: 0.4,
        maxTenureYears: 30,
        prepaymentPolicy: 'No prepayment penalty',
        turnaroundDays: '18–25 days',
      },
      {
        id: 'us-wells',
        bankName: 'Wells Fargo Private Mortgage',
        shortCode: 'WF',
        programName: 'Portfolio Fixed Select',
        interestRate: 6.7,
        processingFeePercent: 0.5,
        maxTenureYears: 30,
        prepaymentPolicy: 'No prepayment penalty',
        turnaroundDays: '15–22 days',
      },
      {
        id: 'us-citi',
        bankName: 'Citibank Relationship Mortgage',
        shortCode: 'CITI',
        programName: 'Citigold Relationship Rate',
        interestRate: 6.35,
        processingFeePercent: 0.6,
        maxTenureYears: 30,
        prepaymentPolicy: 'No prepayment penalty',
        turnaroundDays: '14–20 days',
      },
      {
        id: 'us-usbank',
        bankName: 'U.S. Bank Wealth Lending',
        shortCode: 'USB',
        programName: '15/30 Fixed Private Reserve',
        interestRate: 6.6,
        processingFeePercent: 0.45,
        maxTenureYears: 30,
        prepaymentPolicy: 'No prepayment penalty',
        turnaroundDays: '12–18 days',
      },
    ],
    listingFilterSchema: 'US',
    legal: {
      gdprApplicable: false,
      ukGdprApplicable: false,
      ccpaApplicable: true,
      fairHousingApplicable: true,
      regulatorName: 'Department of State · Division of Licensing Services',
      defaultLicenseNumber: 'NY-109912348 · CA DRE #02184910',
      brokerageDisclosure:
        'Licensed Real Estate Brokerage. All property measurements, HOA fees, and school district boundaries are deemed reliable but not guaranteed and should be independently verified.',
      equalOpportunityStatement:
        'We are pledged to the letter and spirit of U.S. policy for the achievement of equal housing opportunity throughout the Nation (Fair Housing Act).',
    },
  },

  CA: {
    id: 'CA',
    name: 'Canada',
    shortName: 'Canada',
    regionGroup: 'North America',
    flag: '🇨🇦',
    currency: 'CAD',
    locale: 'en-CA',
    defaultLanguage: 'en',
    defaultAreaUnit: 'sqft',
    rentPeriod: 'month',
    phonePlaceholder: '+1 (416) 555-0182',
    addressFormatHint: 'Street, City, Province A1A 1A1',
    mapCenter: { lat: 43.6532, lng: -79.3832, zoom: 5 },
    featuredCities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Whistler'],
    terminology: {
      openHouse: 'Open House',
      bookViewing: 'Schedule a Viewing',
      bookViewingCta: 'Book Private Viewing',
      propertyTaxLabel: 'Property Tax',
      hoaLabel: 'Condo / Maintenance Fees',
      postalCodeLabel: 'Postal Code',
      agentLabel: 'Licensed Realtor® / Broker',
      soldLabel: 'Sold',
      downPaymentLabel: 'Down Payment',
      tenureLabel: 'Amortization',
      listingIdLabel: 'MLS® #',
    },
    mortgage: {
      defaultRate: 5.15,
      minRate: 3.0,
      maxRate: 11.0,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 25,
      tenureOptions: [15, 20, 25, 30],
      supportsPiti: true,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 0.72,
      defaultHomeInsuranceAnnualUsd: 2100,
      defaultHoaMonthlyUsd: 520,
      taxCalculatorType: 'CA_LTT',
      purchaseTax: {
        label: 'Canada Land Transfer Tax (LTT)',
        transferTaxRatePct: 1.5,
        notaryFeePct: 0.25,
        registrationFeePct: 0.1,
        firstHomeBuyerExemptionCapLocal: 4000,
        editableRates: true,
        notes: 'Uses progressive Ontario provincial brackets with optional Toronto Municipal LTT and First-Time Home Buyer rebate.',
      },
    },
    lenders: [
      {
        id: 'ca-rbc',
        bankName: 'RBC Royal Bank Private',
        shortCode: 'RBC',
        programName: '5-Yr Fixed Closed Mortgage',
        interestRate: 4.99,
        processingFeePercent: 0.25,
        maxTenureYears: 30,
        prepaymentPolicy: 'Up to 10% lump sum/yr',
        turnaroundDays: '5–10 business days',
      },
      {
        id: 'ca-td',
        bankName: 'TD Canada Trust Wealth',
        shortCode: 'TD',
        programName: 'Special Fixed Rate 5-Yr',
        interestRate: 5.09,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: 'Up to 15% lump sum/yr',
        turnaroundDays: '5–8 business days',
      },
      {
        id: 'ca-scotia',
        bankName: 'Scotiabank STEP Mortgage',
        shortCode: 'BNS',
        programName: 'Total Equity Plan Fixed',
        interestRate: 5.14,
        processingFeePercent: 0.25,
        maxTenureYears: 30,
        prepaymentPolicy: '15% + 15% match-a-payment',
        turnaroundDays: '6–10 business days',
      },
      {
        id: 'ca-bmo',
        bankName: 'BMO Private Banking',
        shortCode: 'BMO',
        programName: 'Smart Fixed Closed',
        interestRate: 5.04,
        processingFeePercent: 0.3,
        maxTenureYears: 30,
        prepaymentPolicy: 'Up to 20% lump sum/yr',
        turnaroundDays: '5–9 business days',
      },
      {
        id: 'ca-cibc',
        bankName: 'CIBC Imperial Service',
        shortCode: 'CIBC',
        programName: 'Residential Prime Fixed',
        interestRate: 5.19,
        processingFeePercent: 0.25,
        maxTenureYears: 30,
        prepaymentPolicy: 'Up to 10% lump sum/yr',
        turnaroundDays: '5–10 business days',
      },
    ],
    listingFilterSchema: 'CA',
    legal: {
      gdprApplicable: false,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'RECO / BCFSA Provincial Real Estate Council',
      defaultLicenseNumber: 'RECO Brokerage #4819204',
      brokerageDisclosure:
        'Independently owned and operated brokerage. MLS®, REALTOR®, and the associated logos are trademarks of The Canadian Real Estate Association (CREA). Subject to PIPEDA privacy standards.',
    },
  },

  UK: {
    id: 'UK',
    name: 'United Kingdom',
    shortName: 'UK',
    regionGroup: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    locale: 'en-GB',
    defaultLanguage: 'en',
    defaultAreaUnit: 'sqft',
    rentPeriod: 'month',
    phonePlaceholder: '+44 20 7946 0821',
    addressFormatHint: 'Street, Town/City, Postcode SW1A 1AA',
    mapCenter: { lat: 51.5072, lng: -0.1276, zoom: 6 },
    featuredCities: ['London', 'Cotswolds', 'Edinburgh', 'Bath', 'Oxford'],
    terminology: {
      openHouse: 'Open Day',
      bookViewing: 'Book a Viewing',
      bookViewingCta: 'Book Private Viewing',
      propertyTaxLabel: 'Council Tax',
      hoaLabel: 'Service Charge & Ground Rent',
      postalCodeLabel: 'Postcode',
      agentLabel: 'Chartered Estate Agent',
      soldLabel: 'Sold STC',
      downPaymentLabel: 'Deposit',
      tenureLabel: 'Mortgage Term',
      listingIdLabel: 'Ref #',
    },
    mortgage: {
      defaultRate: 4.65,
      minRate: 2.5,
      maxRate: 10.5,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 30,
      tenureOptions: [20, 25, 30, 35],
      supportsPiti: false,
      supportsFixedTracker: true,
      supportsOffsetAccount: false,
      baseRatePct: 4.5,
      defaultPropertyTaxRatePct: 0.35,
      defaultHomeInsuranceAnnualUsd: 1200,
      defaultHoaMonthlyUsd: 400,
      taxCalculatorType: 'UK_SDLT',
      purchaseTax: {
        label: 'UK Stamp Duty Land Tax (SDLT)',
        transferTaxRatePct: 5.0,
        notaryFeePct: 0.3,
        registrationFeePct: 0.15,
        firstHomeBuyerExemptionCapLocal: 300_000,
        editableRates: true,
        notes: 'Calculates progressive England & Northern Ireland residential SDLT bands, including First-Time Buyer relief and Additional Property (+5%) surcharge.',
      },
    },
    lenders: [
      {
        id: 'uk-barclays',
        bankName: 'Barclays Premier Mortgages',
        shortCode: 'BARC',
        programName: '5-Yr Fixed / BoE Tracker',
        interestRate: 4.49,
        trackerRate: 4.89,
        processingFeePercent: 0.2,
        maxTenureYears: 35,
        prepaymentPolicy: '10% overpayment/yr penalty-free',
        turnaroundDays: '10–14 days',
      },
      {
        id: 'uk-hsbc',
        bankName: 'HSBC UK Premier',
        shortCode: 'HSBC',
        programName: 'Premier Fixed & Tracker Select',
        interestRate: 4.44,
        trackerRate: 4.79,
        processingFeePercent: 0.25,
        maxTenureYears: 35,
        prepaymentPolicy: '10% overpayment/yr penalty-free',
        turnaroundDays: '8–12 days',
      },
      {
        id: 'uk-natwest',
        bankName: 'NatWest Private Banking',
        shortCode: 'NWB',
        programName: 'Green EPC A/B Residential',
        interestRate: 4.59,
        trackerRate: 4.95,
        processingFeePercent: 0.15,
        maxTenureYears: 35,
        prepaymentPolicy: '20% overpayment/yr penalty-free',
        turnaroundDays: '10–15 days',
      },
      {
        id: 'uk-nationwide',
        bankName: 'Nationwide Building Society',
        shortCode: 'NBS',
        programName: 'Prime Residential Fixed',
        interestRate: 4.54,
        trackerRate: 4.85,
        processingFeePercent: 0.2,
        maxTenureYears: 35,
        prepaymentPolicy: '10% overpayment/yr penalty-free',
        turnaroundDays: '7–12 days',
      },
      {
        id: 'uk-coutts',
        bankName: 'Coutts Real Estate Finance',
        shortCode: 'COUT',
        programName: 'Prime Central London Bespoke',
        interestRate: 4.72,
        trackerRate: 5.05,
        processingFeePercent: 0.5,
        maxTenureYears: 30,
        prepaymentPolicy: 'Bespoke flexible tranches',
        turnaroundDays: '14–21 days',
      },
    ],
    listingFilterSchema: 'UK',
    legal: {
      gdprApplicable: true,
      ukGdprApplicable: true,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'The Property Ombudsman (TPO) · RICS Regulated',
      defaultLicenseNumber: 'TPO Reg #D14892 · ICO #ZA849201',
      brokerageDisclosure:
        'Member of The Property Ombudsman and ARLA Propertymark. Particulars are prepared in accordance with the Consumer Protection from Unfair Trading Regulations. UK-GDPR compliant.',
    },
  },

  AU: {
    id: 'AU',
    name: 'Australia',
    shortName: 'Australia',
    regionGroup: 'Australia',
    flag: '🇦🇺',
    currency: 'AUD',
    locale: 'en-AU',
    defaultLanguage: 'en',
    defaultAreaUnit: 'sqm',
    rentPeriod: 'week',
    phonePlaceholder: '+61 2 8000 4120',
    addressFormatHint: 'Street, Suburb, State 2000',
    mapCenter: { lat: -33.8688, lng: 151.2093, zoom: 5 },
    featuredCities: ['Sydney', 'Melbourne', 'Brisbane', 'Byron Bay', 'Perth'],
    terminology: {
      openHouse: 'Open Home',
      bookViewing: 'Book an Inspection',
      bookViewingCta: 'Register for Inspection',
      propertyTaxLabel: 'Council Rates',
      hoaLabel: 'Strata Levies',
      postalCodeLabel: 'Postcode',
      agentLabel: 'Licensed Real Estate Agent',
      soldLabel: 'Sold',
      downPaymentLabel: 'Deposit',
      tenureLabel: 'Loan Term',
      listingIdLabel: 'Listing ID',
    },
    mortgage: {
      defaultRate: 6.15,
      minRate: 3.5,
      maxRate: 11.5,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 30,
      tenureOptions: [20, 25, 30],
      supportsPiti: false,
      supportsFixedTracker: false,
      supportsOffsetAccount: true,
      defaultPropertyTaxRatePct: 0.4,
      defaultHomeInsuranceAnnualUsd: 1800,
      defaultHoaMonthlyUsd: 450,
      taxCalculatorType: 'AU_STAMP_DUTY',
      purchaseTax: {
        label: 'Australia Stamp Duty & First-Home Buyer Guide',
        transferTaxRatePct: 4.5,
        notaryFeePct: 0.25,
        registrationFeePct: 0.1,
        firstHomeBuyerExemptionCapLocal: 800_000,
        firstHomeBuyerGrantLocal: 10_000,
        editableRates: true,
        notes: 'Estimates progressive state Transfer (Stamp) Duty for NSW, VIC, and QLD with First Home Buyer concessions & grants.',
      },
    },
    lenders: [
      {
        id: 'au-cba',
        bankName: 'Commonwealth Bank Wealth',
        shortCode: 'CBA',
        programName: 'Wealth Package + 100% Offset',
        interestRate: 6.09,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: 'Unlimited extra repayments + 100% offset',
        turnaroundDays: '5–8 business days',
        supportsOffset: true,
      },
      {
        id: 'au-macquarie',
        bankName: 'Macquarie Private Home Loans',
        shortCode: 'MQG',
        programName: 'Offset Variable Premier',
        interestRate: 5.99,
        processingFeePercent: 0.15,
        maxTenureYears: 30,
        prepaymentPolicy: 'Up to 10 offset accounts included',
        turnaroundDays: '3–5 business days',
        supportsOffset: true,
      },
      {
        id: 'au-anz',
        bankName: 'ANZ Private Property',
        shortCode: 'ANZ',
        programName: 'Simplicity PLUS / Offset',
        interestRate: 6.14,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: 'Unlimited extra repayments',
        turnaroundDays: '5–9 business days',
        supportsOffset: true,
      },
      {
        id: 'au-westpac',
        bankName: 'Westpac Premier Advantage',
        shortCode: 'WBC',
        programName: 'Rocket Repay Offset',
        interestRate: 6.19,
        processingFeePercent: 0.25,
        maxTenureYears: 30,
        prepaymentPolicy: '100% Offset + Redraw',
        turnaroundDays: '5–10 business days',
        supportsOffset: true,
      },
      {
        id: 'au-nab',
        bankName: 'NAB Tailored Home Loan',
        shortCode: 'NAB',
        programName: 'Choice Package Offset',
        interestRate: 6.12,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: '100% Offset included',
        turnaroundDays: '4–7 business days',
        supportsOffset: true,
      },
    ],
    listingFilterSchema: 'AU',
    legal: {
      gdprApplicable: false,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'NSW Fair Trading · Consumer Affairs Victoria',
      defaultLicenseNumber: 'NSW Corp Licence #10084921 · VIC #084192L',
      brokerageDisclosure:
        'Licensed Real Estate Corporation under Australian Consumer Law and the Privacy Act 1988 (Cth). Auction guides and sold prices are provided for informational comparison.',
    },
  },

  DE: {
    id: 'DE',
    name: 'Germany (EU)',
    shortName: 'Germany',
    regionGroup: 'Europe',
    flag: '🇩🇪',
    currency: 'EUR',
    locale: 'de-DE',
    defaultLanguage: 'de',
    defaultAreaUnit: 'sqm',
    rentPeriod: 'month',
    phonePlaceholder: '+49 30 9018 2040',
    addressFormatHint: 'Straße Nr., PLZ Stadt',
    mapCenter: { lat: 52.52, lng: 13.405, zoom: 6 },
    featuredCities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt'],
    terminology: {
      openHouse: 'Open House',
      bookViewing: 'Book a Viewing',
      bookViewingCta: 'Request Private Viewing',
      propertyTaxLabel: 'Grundsteuer',
      hoaLabel: 'Hausgeld',
      postalCodeLabel: 'PLZ',
      agentLabel: 'Licensed Immobilienmakler (§ 34c GewO)',
      soldLabel: 'Verkauft',
      downPaymentLabel: 'Equity / Down Payment',
      tenureLabel: 'Amortization Term',
      listingIdLabel: 'Objekt-Nr.',
    },
    mortgage: {
      defaultRate: 3.65,
      minRate: 2.0,
      maxRate: 9.0,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 25,
      tenureOptions: [10, 15, 20, 25, 30],
      supportsPiti: false,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 0.35,
      defaultHomeInsuranceAnnualUsd: 1100,
      defaultHoaMonthlyUsd: 380,
      taxCalculatorType: 'EU_NOTARY_TAX',
      purchaseTax: {
        label: 'Germany Purchase Tax (Grunderwerbsteuer) & Notary',
        transferTaxRatePct: 6.0,
        notaryFeePct: 1.5,
        registrationFeePct: 0.5,
        agencyFeePct: 3.57,
        editableRates: true,
        notes: 'Grunderwerbsteuer varies by Bundesland (3.5% Bavaria to 6.5% NRW/Brandenburg; Berlin 6.0%). Notary & Grundbuch ~2.0%.',
      },
    },
    lenders: [
      {
        id: 'de-db',
        bankName: 'Deutsche Bank Private Baufinanzierung',
        shortCode: 'DB',
        programName: '15-Yr Sollzinsbindung',
        interestRate: 3.55,
        processingFeePercent: 0.0,
        maxTenureYears: 30,
        prepaymentPolicy: '5% Sondertilgung/yr',
        turnaroundDays: '7–12 days',
      },
      {
        id: 'de-ing',
        bankName: 'ING Deutschland Baufinanzierung',
        shortCode: 'ING',
        programName: 'Annuitätendarlehen Prime',
        interestRate: 3.49,
        processingFeePercent: 0.0,
        maxTenureYears: 30,
        prepaymentPolicy: '5% Sondertilgung/yr free',
        turnaroundDays: '5–8 days',
      },
      {
        id: 'de-commerz',
        bankName: 'Commerzbank Immobilienkredit',
        shortCode: 'CBK',
        programName: '20-Yr Fixed Equity Select',
        interestRate: 3.69,
        processingFeePercent: 0.0,
        maxTenureYears: 30,
        prepaymentPolicy: '5% Sondertilgung/yr',
        turnaroundDays: '6–10 days',
      },
      {
        id: 'de-sparkasse',
        bankName: 'Berliner Sparkasse Private',
        shortCode: 'SPK',
        programName: 'KfW-Combined Green Loan',
        interestRate: 3.62,
        processingFeePercent: 0.1,
        maxTenureYears: 30,
        prepaymentPolicy: '5% Sondertilgung/yr',
        turnaroundDays: '7–14 days',
      },
    ],
    listingFilterSchema: 'EU',
    legal: {
      gdprApplicable: true,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'IHK Berlin · § 34c GewO Erlaubnis',
      defaultLicenseNumber: '§ 34c GewO · HRB 248910 B · USt-IdNr. DE349182041',
      brokerageDisclosure:
        'Erlaubnis nach § 34c GewO. Energy certificate (Energieausweis) figures provided per GEG. Fully GDPR / DSGVO compliant.',
    },
  },

  FR: {
    id: 'FR',
    name: 'France (EU)',
    shortName: 'France',
    regionGroup: 'Europe',
    flag: '🇫🇷',
    currency: 'EUR',
    locale: 'fr-FR',
    defaultLanguage: 'fr',
    defaultAreaUnit: 'sqm',
    rentPeriod: 'month',
    phonePlaceholder: '+33 1 42 68 55 10',
    addressFormatHint: 'Numéro Rue, Code Postal Ville',
    mapCenter: { lat: 48.8566, lng: 2.3522, zoom: 6 },
    featuredCities: ['Paris', 'Nice', 'Lyon', 'Bordeaux'],
    terminology: {
      openHouse: 'Open House',
      bookViewing: 'Book a Viewing',
      bookViewingCta: 'Request Private Visit',
      propertyTaxLabel: 'Taxe Foncière',
      hoaLabel: 'Charges de Copropriété',
      postalCodeLabel: 'Code Postal',
      agentLabel: 'Carte T Licensed Agent',
      soldLabel: 'Vendu',
      downPaymentLabel: 'Apport Personnel',
      tenureLabel: 'Loan Duration',
      listingIdLabel: 'Mandat #',
    },
    mortgage: {
      defaultRate: 3.45,
      minRate: 2.0,
      maxRate: 8.5,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 25,
      tenureOptions: [15, 20, 25],
      supportsPiti: false,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 0.45,
      defaultHomeInsuranceAnnualUsd: 1000,
      defaultHoaMonthlyUsd: 350,
      taxCalculatorType: 'EU_NOTARY_TAX',
      purchaseTax: {
        label: 'France Frais de Notaire & Transfer Tax',
        transferTaxRatePct: 5.8,
        notaryFeePct: 1.5,
        registrationFeePct: 0.5,
        agencyFeePct: 4.0,
        editableRates: true,
        notes: 'Resale properties ("ancien") carry ~7.5–8% combined droits de mutation & frais de notaire (~2.5–3% for new builds).',
      },
    },
    lenders: [
      {
        id: 'fr-bnp',
        bankName: 'BNP Paribas Banque Privée',
        shortCode: 'BNP',
        programName: 'Prêt Immobilier Taux Fixe',
        interestRate: 3.39,
        processingFeePercent: 0.3,
        maxTenureYears: 25,
        prepaymentPolicy: 'Negotiable IRA waiver after 7 yrs',
        turnaroundDays: '14–21 days',
      },
      {
        id: 'fr-ca',
        bankName: 'Crédit Agricole Prestige',
        shortCode: 'CA',
        programName: 'Facilimmo Résidence',
        interestRate: 3.45,
        processingFeePercent: 0.25,
        maxTenureYears: 25,
        prepaymentPolicy: 'Flexible modulation ±10%',
        turnaroundDays: '12–18 days',
      },
      {
        id: 'fr-sg',
        bankName: 'Société Générale Private',
        shortCode: 'SG',
        programName: 'Expresso Immo Fixe',
        interestRate: 3.52,
        processingFeePercent: 0.3,
        maxTenureYears: 25,
        prepaymentPolicy: 'Standard legal cap',
        turnaroundDays: '14–20 days',
      },
      {
        id: 'fr-cic',
        bankName: 'CIC Banque Privée',
        shortCode: 'CIC',
        programName: 'Patrimoine Immobilier',
        interestRate: 3.48,
        processingFeePercent: 0.25,
        maxTenureYears: 25,
        prepaymentPolicy: 'Zero IRA on personal funds',
        turnaroundDays: '10–16 days',
      },
    ],
    listingFilterSchema: 'EU',
    legal: {
      gdprApplicable: true,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'CCI Paris Île-de-France · Loi Hoguet',
      defaultLicenseNumber: 'Carte T CPI 7501 2024 000048192',
      brokerageDisclosure:
        'Titulaire de la Carte Professionnelle Transaction (Loi Hoguet). Diagnostic de Performance Énergétique (DPE) displayed in accordance with Loi Climat. RGPD / GDPR compliant.',
    },
  },

  ES: {
    id: 'ES',
    name: 'Spain (EU)',
    shortName: 'Spain',
    regionGroup: 'Europe',
    flag: '🇪🇸',
    currency: 'EUR',
    locale: 'es-ES',
    defaultLanguage: 'es',
    defaultAreaUnit: 'sqm',
    rentPeriod: 'month',
    phonePlaceholder: '+34 91 555 0194',
    addressFormatHint: 'Calle Nº, CP Ciudad',
    mapCenter: { lat: 40.4168, lng: -3.7038, zoom: 6 },
    featuredCities: ['Madrid', 'Barcelona', 'Marbella', 'Mallorca'],
    terminology: {
      openHouse: 'Open House',
      bookViewing: 'Book a Viewing',
      bookViewingCta: 'Schedule Private Visit',
      propertyTaxLabel: 'IBI Tax',
      hoaLabel: 'Comunidad Fees',
      postalCodeLabel: 'Código Postal',
      agentLabel: 'API Licensed Property Advisor',
      soldLabel: 'Vendido',
      downPaymentLabel: 'Down Payment',
      tenureLabel: 'Mortgage Term',
      listingIdLabel: 'Ref. Catastral',
    },
    mortgage: {
      defaultRate: 3.35,
      minRate: 2.0,
      maxRate: 8.5,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 25,
      tenureOptions: [15, 20, 25, 30],
      supportsPiti: false,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 0.5,
      defaultHomeInsuranceAnnualUsd: 900,
      defaultHoaMonthlyUsd: 260,
      taxCalculatorType: 'EU_NOTARY_TAX',
      purchaseTax: {
        label: 'Spain ITP / IVA Transfer Tax & Notary',
        transferTaxRatePct: 6.0,
        notaryFeePct: 0.8,
        registrationFeePct: 0.5,
        agencyFeePct: 3.0,
        editableRates: true,
        notes: 'Resale ITP varies by Autonomous Community (Madrid 6%, Andalusia 7%, Catalonia 10%). Notary, Gestoría & Registry ~1.3%.',
      },
    },
    lenders: [
      {
        id: 'es-santander',
        bankName: 'Banco Santander Private',
        shortCode: 'SAN',
        programName: 'Hipoteca Fija Select',
        interestRate: 3.25,
        processingFeePercent: 0.0,
        maxTenureYears: 30,
        prepaymentPolicy: 'Statutory cap 0.25%–2%',
        turnaroundDays: '10–15 days',
      },
      {
        id: 'es-bbva',
        bankName: 'BBVA Banca Privada',
        shortCode: 'BBVA',
        programName: 'Hipoteca Fija Bonificada',
        interestRate: 3.32,
        processingFeePercent: 0.0,
        maxTenureYears: 30,
        prepaymentPolicy: 'No opening commission',
        turnaroundDays: '8–14 days',
      },
      {
        id: 'es-caixa',
        bankName: 'CaixaBank Private Banking',
        shortCode: 'CABK',
        programName: 'CasaFácil Fijo',
        interestRate: 3.4,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: 'Flexible early redemption',
        turnaroundDays: '10–16 days',
      },
      {
        id: 'es-sabadell',
        bankName: 'Banco Sabadell International',
        shortCode: 'SAB',
        programName: 'Resident & Non-Resident Fixed',
        interestRate: 3.49,
        processingFeePercent: 0.35,
        maxTenureYears: 25,
        prepaymentPolicy: 'Non-resident friendly up to 70% LTV',
        turnaroundDays: '12–18 days',
      },
    ],
    listingFilterSchema: 'EU',
    legal: {
      gdprApplicable: true,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'Colegio Oficial de Agentes de la Propiedad Inmobiliaria (API)',
      defaultLicenseNumber: 'API #A-28491 · AICAT #9412',
      brokerageDisclosure:
        'Agencia inmobiliaria inscrita en el registro autonómico. Certificado de Eficiencia Energética (CEE) disponible conforme al RD 390/2021. Cumplimiento RGPD / LOPDGDD.',
    },
  },

  IT: {
    id: 'IT',
    name: 'Italy (EU)',
    shortName: 'Italy',
    regionGroup: 'Europe',
    flag: '🇮🇹',
    currency: 'EUR',
    locale: 'it-IT',
    defaultLanguage: 'en',
    defaultAreaUnit: 'sqm',
    rentPeriod: 'month',
    phonePlaceholder: '+39 02 5550 1940',
    addressFormatHint: 'Via Nr., CAP Città',
    mapCenter: { lat: 45.4642, lng: 9.19, zoom: 6 },
    featuredCities: ['Milan', 'Rome', 'Florence', 'Lake Como'],
    terminology: {
      openHouse: 'Open House',
      bookViewing: 'Book a Viewing',
      bookViewingCta: 'Request Private Visit',
      propertyTaxLabel: 'IMU Tax',
      hoaLabel: 'Spese Condominiali',
      postalCodeLabel: 'CAP',
      agentLabel: 'Licensed Agente Immobiliare (REA)',
      soldLabel: 'Venduto',
      downPaymentLabel: 'Down Payment',
      tenureLabel: 'Mortgage Term',
      listingIdLabel: 'Foglio / Particella',
    },
    mortgage: {
      defaultRate: 3.55,
      minRate: 2.0,
      maxRate: 8.5,
      defaultDownPaymentPercent: 20,
      defaultTenureYears: 25,
      tenureOptions: [15, 20, 25, 30],
      supportsPiti: false,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 0.4,
      defaultHomeInsuranceAnnualUsd: 950,
      defaultHoaMonthlyUsd: 310,
      taxCalculatorType: 'EU_NOTARY_TAX',
      purchaseTax: {
        label: 'Italy Imposta di Registro & Notary Fees',
        transferTaxRatePct: 2.0,
        notaryFeePct: 1.5,
        registrationFeePct: 0.5,
        agencyFeePct: 3.0,
        editableRates: true,
        notes: 'Primary residence ("prima casa") carries 2% Imposta di Registro on cadastral value (9% for second homes) plus notary & buyer agency fee.',
      },
    },
    lenders: [
      {
        id: 'it-intesa',
        bankName: 'Intesa Sanpaolo Private',
        shortCode: 'ISP',
        programName: 'Mutuo Domus Fisso Green',
        interestRate: 3.45,
        processingFeePercent: 0.25,
        maxTenureYears: 30,
        prepaymentPolicy: 'Zero penalty (Legge Bersani)',
        turnaroundDays: '14–21 days',
      },
      {
        id: 'it-unicredit',
        bankName: 'UniCredit Wealth Mortgage',
        shortCode: 'UCG',
        programName: 'Mutuo Sostenibilità Energetica',
        interestRate: 3.52,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: 'Zero penalty (Legge Bersani)',
        turnaroundDays: '12–18 days',
      },
      {
        id: 'it-fineco',
        bankName: 'Fineco Private Lending',
        shortCode: 'FBK',
        programName: 'Mutuo Fisso Classe A/B',
        interestRate: 3.59,
        processingFeePercent: 0.15,
        maxTenureYears: 30,
        prepaymentPolicy: 'Zero penalty (Legge Bersani)',
        turnaroundDays: '10–15 days',
      },
    ],
    listingFilterSchema: 'EU',
    legal: {
      gdprApplicable: true,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'Camera di Commercio di Milano · REA',
      defaultLicenseNumber: 'REA MI-2648190 · P.IVA 12490820961',
      brokerageDisclosure:
        'Mediazione immobiliare iscritta alla Camera di Commercio. Classe Energetica (APE) certificata. Conformità GDPR (Reg. UE 2016/679).',
    },
  },

  NL: {
    id: 'NL',
    name: 'Netherlands (EU)',
    shortName: 'Netherlands',
    regionGroup: 'Europe',
    flag: '🇳🇱',
    currency: 'EUR',
    locale: 'nl-NL',
    defaultLanguage: 'en',
    defaultAreaUnit: 'sqm',
    rentPeriod: 'month',
    phonePlaceholder: '+31 20 794 0182',
    addressFormatHint: 'Straat Nr., 1011 AB Stad',
    mapCenter: { lat: 52.3676, lng: 4.9041, zoom: 7 },
    featuredCities: ['Amsterdam', 'Rotterdam', 'Utrecht', 'The Hague'],
    terminology: {
      openHouse: 'Open Huis',
      bookViewing: 'Book a Viewing',
      bookViewingCta: 'Schedule Viewing',
      propertyTaxLabel: 'OZB Tax',
      hoaLabel: 'VvE Service Contribution',
      postalCodeLabel: 'Postcode',
      agentLabel: 'NVM Registered Makelaar',
      soldLabel: 'Verkocht',
      downPaymentLabel: 'Own Funds',
      tenureLabel: 'Mortgage Term',
      listingIdLabel: 'Kadaster Ref.',
    },
    mortgage: {
      defaultRate: 3.75,
      minRate: 2.2,
      maxRate: 8.5,
      defaultDownPaymentPercent: 10,
      defaultTenureYears: 30,
      tenureOptions: [15, 20, 25, 30],
      supportsPiti: false,
      supportsFixedTracker: false,
      supportsOffsetAccount: false,
      defaultPropertyTaxRatePct: 0.15,
      defaultHomeInsuranceAnnualUsd: 900,
      defaultHoaMonthlyUsd: 290,
      taxCalculatorType: 'EU_NOTARY_TAX',
      purchaseTax: {
        label: 'Netherlands Overdrachtsbelasting & Notary',
        transferTaxRatePct: 2.0,
        notaryFeePct: 0.75,
        registrationFeePct: 0.35,
        agencyFeePct: 1.5,
        firstHomeBuyerExemptionCapLocal: 525_000,
        editableRates: true,
        notes: 'Standard owner-occupier transfer tax (Overdrachtsbelasting) is 2% (0% starter exemption under €525k; 10.4% for investors).',
      },
    },
    lenders: [
      {
        id: 'nl-ing',
        bankName: 'ING Nederland Hypotheken',
        shortCode: 'ING',
        programName: '10-Yr Fixed Label A Discount',
        interestRate: 3.69,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: '10% penalty-free/yr',
        turnaroundDays: '5–10 days',
      },
      {
        id: 'nl-abn',
        bankName: 'ABN AMRO MeesPierson',
        shortCode: 'ABN',
        programName: 'Duurzaam Wonen Hypotheek',
        interestRate: 3.74,
        processingFeePercent: 0.2,
        maxTenureYears: 30,
        prepaymentPolicy: '10% penalty-free/yr',
        turnaroundDays: '6–10 days',
      },
      {
        id: 'nl-rabo',
        bankName: 'Rabobank Private Banking',
        shortCode: 'RABO',
        programName: 'Basis & Plusvoorwaarden',
        interestRate: 3.65,
        processingFeePercent: 0.25,
        maxTenureYears: 30,
        prepaymentPolicy: '20% penalty-free/yr',
        turnaroundDays: '5–9 days',
      },
    ],
    listingFilterSchema: 'EU',
    legal: {
      gdprApplicable: true,
      ukGdprApplicable: false,
      ccpaApplicable: false,
      fairHousingApplicable: false,
      regulatorName: 'NVM · Nederlandse Coöperatieve Vereniging van Makelaars',
      defaultLicenseNumber: 'NVM #40918 · KvK 84910248',
      brokerageDisclosure:
        'Aangesloten bij de NVM. Meetinstructie conform NEN 2580. Energielabel verplicht bij overdracht. Volledig AVG / GDPR-conform.',
    },
  },
};

export const MARKET_LIST: MarketProfile[] = Object.values(MARKETS);

/**
 * Easy extensibility helper for white-label deployments adding custom markets (e.g. CH, IE, NZ, AE).
 */
export function registerMarket(profile: MarketProfile): void {
  MARKETS[profile.id] = profile;
}

export function getMarketProfile(marketId: string | null | undefined): MarketProfile {
  if (marketId && marketId in MARKETS) {
    return MARKETS[marketId as MarketId];
  }
  return MARKETS[DEFAULT_MARKET_ID];
}

/**
 * Deterministically infers a suggested MarketId from browser locale + IANA timezone.
 */
export function detectVisitorMarket(
  navigatorLanguage?: string,
  timeZone?: string
): MarketId {
  const tz = (timeZone ?? '').toLowerCase();
  const lang = (navigatorLanguage ?? '').toLowerCase();

  if (tz.startsWith('australia/') || lang.endsWith('-au')) return 'AU';
  if (tz === 'europe/london' || lang.endsWith('-gb')) return 'UK';
  if (
    tz.startsWith('america/toronto') ||
    tz.startsWith('america/vancouver') ||
    tz.startsWith('america/montreal') ||
    tz.startsWith('america/edmonton') ||
    tz.startsWith('america/winnipeg') ||
    lang.endsWith('-ca')
  ) {
    return 'CA';
  }
  if (tz === 'europe/berlin' || lang.startsWith('de')) return 'DE';
  if (tz === 'europe/paris' || lang.startsWith('fr')) return 'FR';
  if (tz === 'europe/madrid' || lang.startsWith('es')) return 'ES';
  if (tz === 'europe/rome' || lang.startsWith('it')) return 'IT';
  if (tz === 'europe/amsterdam' || lang.startsWith('nl')) return 'NL';
  if (tz.startsWith('america/')) return 'US';

  return DEFAULT_MARKET_ID;
}
