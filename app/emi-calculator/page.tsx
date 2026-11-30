import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import EmiStandaloneClient from '@/components/EmiStandaloneClient';

export const metadata: Metadata = {
  title: 'International Mortgage Calculator Suite',
  description:
    'Calculate monthly mortgage payments, PITI breakdowns, regional purchase taxes (SDLT, Stamp Duty, Land Transfer Tax), amortization schedules, prepayments, and lender rates.',
};

export default function EmiCalculatorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B]" />}>
      <EmiStandaloneClient />
    </Suspense>
  );
}
