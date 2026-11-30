import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import EmiStandaloneClient from '@/components/EmiStandaloneClient';

export const metadata: Metadata = {
  title: 'Mortgage Calculator, Taxes & Lender Rates',
  description:
    'Calculate monthly mortgage payments, PITI breakdown, UK Stamp Duty, Canada LTT, Australia Stamp Duty & Offset, EU Notary costs, amortization schedules, and lender pre-approval.',
};

export default function MortgageCalculatorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[#6B6B6B]">
          Loading Mortgage Calculator Suite...
        </div>
      }
    >
      <EmiStandaloneClient />
    </Suspense>
  );
}
