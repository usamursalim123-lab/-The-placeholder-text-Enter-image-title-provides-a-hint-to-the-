import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAustraliaStampDuty,
  calculateCanadaLtt,
  calculateEditableClosingCosts,
  calculatePitiBreakdown,
  calculateUkSdlt,
  simulateOffsetAccount,
} from './marketTaxes';
import {
  convertArea,
  formatArea,
  formatRentalPrice,
  formatUsdPrice,
} from './currency';
import { detectVisitorMarket, MARKETS } from '../config/markets';

describe('International Market Taxes, PITI, Offset, Currency & Units', () => {
  it('calculates US/CA PITI monthly housing breakdown accurately', () => {
    const piti = calculatePitiBreakdown({
      propertyPriceLocal: 1_200_000,
      monthlyPrincipalAndInterestLocal: 6000,
      annualPropertyTaxRatePct: 1.2,
      annualHomeInsuranceLocal: 2400,
      monthlyHoaOrCondoLocal: 500,
    });
    assert.equal(Math.round(piti.propertyTax), 1200);
    assert.equal(Math.round(piti.homeInsurance), 200);
    assert.equal(piti.hoaOrCondo, 500);
    assert.equal(Math.round(piti.totalMonthlyPayment), 7900);
  });

  it('simulates Australian offset account interest and term savings', () => {
    const res = simulateOffsetAccount(800_000, 6.2, 360, 150_000);
    assert.ok(res.monthsSaved > 40, 'Offset balance should shave years off a 30-yr mortgage');
    assert.ok(res.interestSaved > 200_000, 'Offset balance should save substantial interest');
    assert.ok(res.newTotalInterest < res.originalTotalInterest);
  });

  it('calculates UK SDLT progressive bands for standard, first-time buyer, and additional dwellings', () => {
    const std = calculateUkSdlt({ priceGbp: 450_000, buyerType: 'standard' });
    // 0 on 125k + 2% on 125k (2500) + 5% on 200k (10000) = 12,500
    assert.equal(Math.round(std.primaryTax), 12_500);

    const ftb = calculateUkSdlt({ priceGbp: 450_000, buyerType: 'first-time' });
    // 0 on 300k + 5% on 150k = 7,500 (5,000 relief)
    assert.equal(Math.round(ftb.primaryTax), 7_500);
    assert.equal(Math.round(ftb.rebateOrRelief), 5_000);

    const addl = calculateUkSdlt({ priceGbp: 450_000, buyerType: 'additional' });
    // Standard 12,500 + 5% of 450,000 (22,500) = 35,000
    assert.equal(Math.round(addl.primaryTax), 35_000);
  });

  it('calculates Canada Land Transfer Tax with optional Toronto municipal tax and FTB rebates', () => {
    const ontarioOnly = calculateCanadaLtt({
      priceCad: 1_000_000,
      includeTorontoMunicipal: false,
      firstTimeBuyer: false,
    });
    // 55k*0.5% (275) + 195k*1% (1950) + 150k*1.5% (2250) + 600k*2% (12000) = 16,475
    assert.equal(Math.round(ontarioOnly.primaryTax), 16_475);

    const torontoFtb = calculateCanadaLtt({
      priceCad: 1_000_000,
      includeTorontoMunicipal: true,
      firstTimeBuyer: true,
    });
    // 16475 * 2 = 32950 - (4000 + 4475) = 24,475
    assert.equal(Math.round(torontoFtb.primaryTax), 24_475);
    assert.equal(Math.round(torontoFtb.rebateOrRelief), 8_475);
  });

  it('calculates Australia Stamp Duty with NSW First Home Buyer full exemption under A$800k', () => {
    const exempt = calculateAustraliaStampDuty({
      priceAud: 750_000,
      state: 'NSW',
      firstHomeBuyer: true,
    });
    assert.equal(Math.round(exempt.primaryTax), 0);
    assert.ok(exempt.rebateOrRelief > 20_000);

    const standard = calculateAustraliaStampDuty({
      priceAud: 1_500_000,
      state: 'VIC',
      firstHomeBuyer: false,
    });
    assert.ok(standard.primaryTax > 70_000);
  });

  it('calculates editable EU closing & notary costs for Germany profile', () => {
    const deCfg = MARKETS.DE.mortgage.purchaseTax;
    const est = calculateEditableClosingCosts({
      priceLocal: 1_000_000,
      transferTaxRatePct: deCfg.transferTaxRatePct,
      notaryFeePct: deCfg.notaryFeePct,
      registrationFeePct: deCfg.registrationFeePct,
      agencyFeePct: deCfg.agencyFeePct,
      label: deCfg.label,
      notes: deCfg.notes,
    });
    assert.equal(Math.round(est.primaryTax), 60_000);
    assert.equal(Math.round(est.totalUpfrontCost), 115_700);
  });

  it('converts area between sq ft and sq m and formats AU weekly rent', () => {
    assert.equal(convertArea(1076.39, 'sqm'), 100);
    assert.equal(formatArea(2153, 'sqm'), '200 m²');
    assert.equal(formatArea(2153, 'sqft'), '2,153 sq ft');

    const auRent = formatRentalPrice(5200, 'AUD', 'week', { locale: 'en-AU' });
    assert.ok(auRent.endsWith('/wk'), `Expected /wk suffix, got ${auRent}`);
    const ukPrice = formatUsdPrice(1_000_000, 'GBP', { locale: 'en-GB' });
    assert.ok(ukPrice.includes('£'), `Expected £ symbol, got ${ukPrice}`);
  });

  it('auto-detects visitor market from browser locale and timezone', () => {
    assert.equal(detectVisitorMarket('en-GB', 'Europe/London'), 'UK');
    assert.equal(detectVisitorMarket('en-AU', 'Australia/Sydney'), 'AU');
    assert.equal(detectVisitorMarket('de-DE', 'Europe/Berlin'), 'DE');
    assert.equal(detectVisitorMarket('fr-FR', 'Europe/Paris'), 'FR');
    assert.equal(detectVisitorMarket('en-CA', 'America/Toronto'), 'CA');
    assert.equal(detectVisitorMarket('en-US', 'America/New_York'), 'US');
  });
});
