export interface MortgageInput {
  propertyPrice: number;
  downPaymentPercent?: number;
  downPaymentAmount?: number;
  annualInterestRate: number;
  tenureYears?: number;
  tenureMonths?: number;
}

export interface MortgageResult {
  propertyPrice: number;
  downPayment: number;
  downPaymentPercent: number;
  loanAmount: number;
  ltvRatio: number;
  annualInterestRate: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  principalRatio: number;
  interestRatio: number;
}

export interface MonthlyAmortizationRow {
  month: number;
  year: number;
  emi: number;
  principal: number;
  interest: number;
  prepayment: number;
  remainingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

export interface YearlyAmortizationRow {
  year: number;
  totalEmi: number;
  principalPaid: number;
  interestPaid: number;
  prepaymentPaid: number;
  endingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

export interface TenureComparisonRow {
  tenureYears: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalCost: number;
  isLowestEmi: boolean;
  isLowestInterest: boolean;
}

export interface PrepaymentSimulationInput {
  loanAmount: number;
  annualInterestRate: number;
  tenureMonths: number;
  prepaymentAmount: number;
  /** 1-indexed month number when the lump-sum part-payment is applied */
  prepaymentMonth: number;
}

export interface PrepaymentSimulationResult {
  originalMonths: number;
  newMonths: number;
  monthsSaved: number;
  yearsSaved: number;
  originalTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
  monthlyEmi: number;
  appliedPrepayment: number;
  schedule: MonthlyAmortizationRow[];
}

export interface AffordabilityInput {
  monthlyIncome: number;
  existingEmis: number;
  monthlyExpenses: number;
  annualInterestRate: number;
  tenureYears: number;
  downPaymentPercent: number;
}

export interface AffordabilityResult {
  maxMonthlyEmi: number;
  maxLoanEligibility: number;
  conservativeBudget: number;
  recommendedBudget: number;
  stretchBudget: number;
  dtiRatio: number;
}

export interface LenderOffer {
  id: string;
  bankName: string;
  shortCode: string;
  programName: string;
  interestRate: number;
  processingFeePercent: number;
  maxTenureYears: number;
  prepaymentPenalty: string;
  turnaroundDays: string;
}

export const DEFAULT_CARD_EMI_CONFIG = {
  downPaymentPercent: 20,
  annualInterestRate: 8.5,
  tenureYears: 20,
} as const;

export const MOCK_LENDERS: LenderOffer[] = [
  {
    id: 'lender-hdfc',
    bankName: 'HDFC Premier Home Loans',
    shortCode: 'HDFC',
    programName: 'Signature Residence Advantage',
    interestRate: 8.45,
    processingFeePercent: 0.5,
    maxTenureYears: 30,
    prepaymentPenalty: 'Zero on floating',
    turnaroundDays: '3–5 business days',
  },
  {
    id: 'lender-sbi',
    bankName: 'SBI Privilege Realty',
    shortCode: 'SBI',
    programName: 'Regular Prime Home Finance',
    interestRate: 8.35,
    processingFeePercent: 0.35,
    maxTenureYears: 30,
    prepaymentPenalty: 'Zero on floating',
    turnaroundDays: '5–7 business days',
  },
  {
    id: 'lender-icici',
    bankName: 'ICICI Private Banking',
    shortCode: 'ICICI',
    programName: 'Wealth Priority Mortgage',
    interestRate: 8.6,
    processingFeePercent: 0.5,
    maxTenureYears: 30,
    prepaymentPenalty: 'Zero on floating',
    turnaroundDays: '3–4 business days',
  },
  {
    id: 'lender-meridian',
    bankName: 'Meridian Private Bank',
    shortCode: 'MPB',
    programName: 'Architectural Jumbo Reserve',
    interestRate: 6.75,
    processingFeePercent: 0.75,
    maxTenureYears: 25,
    prepaymentPenalty: 'Zero after 12 mos',
    turnaroundDays: '4–6 business days',
  },
  {
    id: 'lender-hsbc',
    bankName: 'HSBC Premier Global',
    shortCode: 'HSBC',
    programName: 'Cross-Border Premier Home',
    interestRate: 7.45,
    processingFeePercent: 0.6,
    maxTenureYears: 25,
    prepaymentPenalty: 'Zero on floating',
    turnaroundDays: '5–7 business days',
  },
  {
    id: 'lender-axis',
    bankName: 'Axis Burgundy Estates',
    shortCode: 'AXIS',
    programName: 'Fast-Track Bespoke Loan',
    interestRate: 8.75,
    processingFeePercent: 0.5,
    maxTenureYears: 30,
    prepaymentPenalty: 'Zero on floating',
    turnaroundDays: '2–4 business days',
  },
];

/**
 * Standard EMI formula: EMI = P × r × (1+r)^n / ((1+r)^n − 1)
 */
export function calculateRawEmi(
  principal: number,
  annualInterestRate: number,
  tenureMonths: number
): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(tenureMonths));
  const r = Math.max(0, annualInterestRate) / 12 / 100;
  if (P === 0) return 0;
  if (r === 0) return P / n;
  const factor = Math.pow(1 + r, n);
  return (P * r * factor) / (factor - 1);
}

/**
 * Computes complete EMI summary including down payment, loan amount, LTV, and ratios.
 */
export function calculateMortgage(input: MortgageInput): MortgageResult {
  const propertyPrice = Math.max(0, input.propertyPrice);
  let downPayment: number;
  let downPaymentPercent: number;

  if (typeof input.downPaymentAmount === 'number') {
    downPayment = Math.min(propertyPrice, Math.max(0, input.downPaymentAmount));
    downPaymentPercent =
      propertyPrice > 0 ? (downPayment / propertyPrice) * 100 : 0;
  } else {
    downPaymentPercent = Math.min(
      95,
      Math.max(0, input.downPaymentPercent ?? 20)
    );
    downPayment = propertyPrice * (downPaymentPercent / 100);
  }

  const loanAmount = Math.max(0, propertyPrice - downPayment);
  const ltvRatio = propertyPrice > 0 ? (loanAmount / propertyPrice) * 100 : 0;
  const annualInterestRate = Math.max(0, input.annualInterestRate);
  const tenureMonths = Math.max(
    1,
    Math.round(
      typeof input.tenureMonths === 'number'
        ? input.tenureMonths
        : (input.tenureYears ?? 20) * 12
    )
  );

  const monthlyEmi = calculateRawEmi(loanAmount, annualInterestRate, tenureMonths);
  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - loanAmount);
  const principalRatio =
    totalPayment > 0 ? (loanAmount / totalPayment) * 100 : 100;
  const interestRatio =
    totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  return {
    propertyPrice,
    downPayment,
    downPaymentPercent,
    loanAmount,
    ltvRatio,
    annualInterestRate,
    tenureMonths,
    monthlyEmi,
    totalPayment,
    totalInterest,
    principalRatio,
    interestRatio,
  };
}

/**
 * Default property card EMI: 20% down payment, 8.5% interest, 20-year tenure.
 */
export function calculateDefaultPropertyEmi(
  propertyPrice: number,
  downPaymentPercent: number = DEFAULT_CARD_EMI_CONFIG.downPaymentPercent,
  annualInterestRate: number = DEFAULT_CARD_EMI_CONFIG.annualInterestRate,
  tenureYears: number = DEFAULT_CARD_EMI_CONFIG.tenureYears
): number {
  return calculateMortgage({
    propertyPrice,
    downPaymentPercent,
    annualInterestRate,
    tenureYears,
  }).monthlyEmi;
}

/**
 * Builds month-by-month amortization schedule with optional lump-sum prepayment.
 */
export function buildMonthlyAmortizationSchedule(
  loanAmount: number,
  annualInterestRate: number,
  tenureMonths: number,
  prepayment?: { amount: number; month: number }
): MonthlyAmortizationRow[] {
  const P = Math.max(0, loanAmount);
  const n = Math.max(1, Math.round(tenureMonths));
  const r = Math.max(0, annualInterestRate) / 12 / 100;
  if (P === 0) return [];

  const emi = calculateRawEmi(P, annualInterestRate, n);
  const rows: MonthlyAmortizationRow[] = [];
  let balance = P;
  let cumulativePrincipal = 0;
  let cumulativeInterest = 0;

  for (let month = 1; month <= n && balance > 0.01; month++) {
    const interest = balance * r;
    let principal = emi - interest;
    let actualEmi = emi;

    if (principal >= balance) {
      principal = balance;
      actualEmi = principal + interest;
    }

    balance = Math.max(0, balance - principal);
    let prepaymentPaid = 0;
    if (
      prepayment &&
      prepayment.amount > 0 &&
      Math.round(prepayment.month) === month &&
      balance > 0
    ) {
      prepaymentPaid = Math.min(balance, prepayment.amount);
      balance = Math.max(0, balance - prepaymentPaid);
    }

    cumulativePrincipal += principal + prepaymentPaid;
    cumulativeInterest += interest;

    rows.push({
      month,
      year: Math.ceil(month / 12),
      emi: actualEmi,
      principal,
      interest,
      prepayment: prepaymentPaid,
      remainingBalance: balance,
      cumulativePrincipal,
      cumulativeInterest,
    });
  }

  return rows;
}

/**
 * Aggregates monthly amortization rows into yearly milestones.
 */
export function aggregateYearlyAmortization(
  monthlyRows: MonthlyAmortizationRow[]
): YearlyAmortizationRow[] {
  const byYear = new Map<number, YearlyAmortizationRow>();
  for (const row of monthlyRows) {
    const existing = byYear.get(row.year);
    if (!existing) {
      byYear.set(row.year, {
        year: row.year,
        totalEmi: row.emi,
        principalPaid: row.principal,
        interestPaid: row.interest,
        prepaymentPaid: row.prepayment,
        endingBalance: row.remainingBalance,
        cumulativePrincipal: row.cumulativePrincipal,
        cumulativeInterest: row.cumulativeInterest,
      });
    } else {
      existing.totalEmi += row.emi;
      existing.principalPaid += row.principal;
      existing.interestPaid += row.interest;
      existing.prepaymentPaid += row.prepayment;
      existing.endingBalance = row.remainingBalance;
      existing.cumulativePrincipal = row.cumulativePrincipal;
      existing.cumulativeInterest = row.cumulativeInterest;
    }
  }
  return Array.from(byYear.values()).sort((a, b) => a.year - b.year);
}

/**
 * Side-by-side tenure comparison for 5, 10, 15, 20, 25, and 30 years.
 */
export function buildTenureComparison(
  loanAmount: number,
  annualInterestRate: number,
  tenures: number[] = [5, 10, 15, 20, 25, 30]
): TenureComparisonRow[] {
  const rows = tenures.map((years) => {
    const months = years * 12;
    const emi = calculateRawEmi(loanAmount, annualInterestRate, months);
    const totalCost = emi * months;
    const totalInterest = Math.max(0, totalCost - Math.max(0, loanAmount));
    return {
      tenureYears: years,
      tenureMonths: months,
      monthlyEmi: emi,
      totalInterest,
      totalCost,
      isLowestEmi: false,
      isLowestInterest: false,
    };
  });

  if (rows.length > 0) {
    let minEmiIdx = 0;
    let minIntIdx = 0;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i].monthlyEmi < rows[minEmiIdx].monthlyEmi) minEmiIdx = i;
      if (rows[i].totalInterest < rows[minIntIdx].totalInterest) minIntIdx = i;
    }
    rows[minEmiIdx].isLowestEmi = true;
    rows[minIntIdx].isLowestInterest = true;
  }

  return rows;
}

/**
 * Simulates a lump-sum part-payment while keeping the monthly EMI constant to reduce tenure & interest.
 */
export function simulatePrepayment(
  input: PrepaymentSimulationInput
): PrepaymentSimulationResult {
  const originalSchedule = buildMonthlyAmortizationSchedule(
    input.loanAmount,
    input.annualInterestRate,
    input.tenureMonths
  );
  const clampedMonth = Math.min(
    Math.max(1, Math.round(input.prepaymentMonth)),
    Math.max(1, input.tenureMonths)
  );
  const newSchedule = buildMonthlyAmortizationSchedule(
    input.loanAmount,
    input.annualInterestRate,
    input.tenureMonths,
    { amount: Math.max(0, input.prepaymentAmount), month: clampedMonth }
  );

  const originalTotalInterest = originalSchedule.reduce(
    (sum, r) => sum + r.interest,
    0
  );
  const newTotalInterest = newSchedule.reduce((sum, r) => sum + r.interest, 0);
  const appliedPrepayment = newSchedule.reduce((sum, r) => sum + r.prepayment, 0);

  const originalMonths = originalSchedule.length;
  const newMonths = newSchedule.length;
  const monthsSaved = Math.max(0, originalMonths - newMonths);

  return {
    originalMonths,
    newMonths,
    monthsSaved,
    yearsSaved: Number((monthsSaved / 12).toFixed(1)),
    originalTotalInterest,
    newTotalInterest,
    interestSaved: Math.max(0, originalTotalInterest - newTotalInterest),
    monthlyEmi: calculateRawEmi(
      input.loanAmount,
      input.annualInterestRate,
      input.tenureMonths
    ),
    appliedPrepayment,
    schedule: newSchedule,
  };
}

/**
 * Calculates maximum loan eligibility and recommended property budget using FOIR + disposable surplus.
 */
export function calculateAffordability(
  input: AffordabilityInput
): AffordabilityResult {
  const income = Math.max(0, input.monthlyIncome);
  const existingEmis = Math.max(0, input.existingEmis);
  const expenses = Math.max(0, input.monthlyExpenses);
  const r = Math.max(0, input.annualInterestRate) / 12 / 100;
  const n = Math.max(12, Math.round(input.tenureYears * 12));
  const dpPct = Math.min(80, Math.max(5, input.downPaymentPercent));

  // Lenders typically cap total debt obligations at 50% of gross income,
  // while maintaining living expense buffer (disposable income * 0.8).
  const foirLimit = Math.max(0, income * 0.5 - existingEmis);
  const surplusLimit = Math.max(0, (income - existingEmis - expenses) * 0.85);
  const maxMonthlyEmi = Math.max(0, Math.min(foirLimit, surplusLimit));

  let maxLoanEligibility = 0;
  if (maxMonthlyEmi > 0) {
    if (r === 0) {
      maxLoanEligibility = maxMonthlyEmi * n;
    } else {
      const factor = Math.pow(1 + r, n);
      maxLoanEligibility = (maxMonthlyEmi * (factor - 1)) / (r * factor);
    }
  }

  const ltvFactor = Math.max(0.2, 1 - dpPct / 100);
  const recommendedBudget = maxLoanEligibility / ltvFactor;
  const conservativeBudget = recommendedBudget * 0.82;
  const stretchBudget = recommendedBudget * 1.1;
  const dtiRatio =
    income > 0 ? ((existingEmis + maxMonthlyEmi) / income) * 100 : 0;

  return {
    maxMonthlyEmi,
    maxLoanEligibility,
    conservativeBudget,
    recommendedBudget,
    stretchBudget,
    dtiRatio,
  };
}

export function formatCurrency(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return '$0';
  if (compact) {
    if (amount >= 1_000_000) {
      return `$${(amount / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
    }
    if (amount >= 1_000) {
      return `$${Math.round(amount / 1_000)}K`;
    }
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatCompactPrice(price: number, period?: string): string {
  const formatted = formatCurrency(price, price >= 1_000_000);
  return period ? `${formatted}${period}` : formatted;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(
    Math.round(value)
  );
}
