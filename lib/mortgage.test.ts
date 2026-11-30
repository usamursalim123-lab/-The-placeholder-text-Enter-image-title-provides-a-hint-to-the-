import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateYearlyAmortization,
  buildMonthlyAmortizationSchedule,
  buildTenureComparison,
  calculateAffordability,
  calculateDefaultPropertyEmi,
  calculateMortgage,
  formatCurrency,
  simulatePrepayment,
} from './mortgage';
import { formatAmountInCurrency, formatUsdPrice } from './currency';

describe('calculateMortgage & EMI suite', () => {
  it('computes accurate monthly EMI, LTV, and totals for a standard 30-year mortgage', () => {
    const result = calculateMortgage({
      propertyPrice: 1_000_000,
      downPaymentPercent: 20,
      annualInterestRate: 6,
      tenureYears: 30,
    });

    assert.equal(result.downPayment, 200_000);
    assert.equal(result.loanAmount, 800_000);
    assert.equal(result.ltvRatio, 80);
    assert.equal(Math.round(result.monthlyEmi), 4796);
    assert.ok(result.totalInterest > 920_000 && result.totalInterest < 930_000);
    assert.ok(Math.abs(result.principalRatio + result.interestRatio - 100) < 0.01);
  });

  it('supports downPaymentAmount and tenureMonths directly', () => {
    const result = calculateMortgage({
      propertyPrice: 2_000_000,
      downPaymentAmount: 500_000,
      annualInterestRate: 8.5,
      tenureMonths: 240,
    });

    assert.equal(result.downPayment, 500_000);
    assert.equal(result.downPaymentPercent, 25);
    assert.equal(result.loanAmount, 1_500_000);
    assert.equal(result.tenureMonths, 240);
    assert.ok(result.monthlyEmi > 12_900 && result.monthlyEmi < 13_100);
  });

  it('computes default card EMI at 20% down, 8.5% rate, 20-year tenure', () => {
    const emi = calculateDefaultPropertyEmi(5_000_000);
    const manual = calculateMortgage({
      propertyPrice: 5_000_000,
      downPaymentPercent: 20,
      annualInterestRate: 8.5,
      tenureYears: 20,
    }).monthlyEmi;
    assert.equal(emi, manual);
  });

  it('builds tenure comparison highlighting lowest EMI (30y) and lowest total interest (5y)', () => {
    const rows = buildTenureComparison(1_000_000, 8.5);
    assert.equal(rows.length, 6);
    assert.equal(rows[0].tenureYears, 5);
    assert.equal(rows[0].isLowestInterest, true);
    assert.equal(rows[5].tenureYears, 30);
    assert.equal(rows[5].isLowestEmi, true);
    assert.ok(rows[5].monthlyEmi < rows[0].monthlyEmi);
    assert.ok(rows[5].totalInterest > rows[0].totalInterest);
  });

  it('builds monthly & yearly amortization ending at zero balance', () => {
    const monthly = buildMonthlyAmortizationSchedule(500_000, 8.5, 120);
    assert.equal(monthly.length, 120);
    assert.ok(monthly[monthly.length - 1].remainingBalance < 1);

    const yearly = aggregateYearlyAmortization(monthly);
    assert.equal(yearly.length, 10);
    assert.ok(yearly[yearly.length - 1].endingBalance < 1);
  });

  it('simulates prepayment saving meaningful months and interest', () => {
    const sim = simulatePrepayment({
      loanAmount: 1_000_000,
      annualInterestRate: 8.5,
      tenureMonths: 240,
      prepaymentAmount: 200_000,
      prepaymentMonth: 24,
    });
    assert.ok(sim.monthsSaved >= 50);
    assert.ok(sim.interestSaved > 300_000);
    assert.equal(sim.appliedPrepayment, 200_000);
  });

  it('computes affordability eligibility and budget range from income, existing EMIs, and expenses', () => {
    const aff = calculateAffordability({
      monthlyIncome: 30_000,
      existingEmis: 2_000,
      monthlyExpenses: 8_000,
      annualInterestRate: 8.5,
      tenureYears: 20,
      downPaymentPercent: 20,
    });
    assert.ok(aff.maxMonthlyEmi > 12_000 && aff.maxMonthlyEmi <= 13_000);
    assert.ok(aff.maxLoanEligibility > 1_400_000);
    assert.ok(aff.conservativeBudget < aff.recommendedBudget);
    assert.ok(aff.recommendedBudget < aff.stretchBudget);
  });

  it('formats international currencies USD, CAD, GBP, AUD, EUR accurately', () => {
    assert.equal(formatCurrency(12_450_000, true), '$12.45M');
    assert.ok(formatAmountInCurrency(1_250_000, 'GBP', { compact: true }).includes('£'));
    assert.ok(formatAmountInCurrency(1_250_000, 'EUR').includes('€'));
    assert.ok(formatUsdPrice(1_000_000, 'CAD').includes('$'));
    assert.ok(formatUsdPrice(1_000_000, 'AUD').includes('$'));
  });
});
