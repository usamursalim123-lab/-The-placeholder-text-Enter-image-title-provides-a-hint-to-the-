import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPortalData } from '@/lib/portalData';
import BookingCheckoutView from '@/components/BookingCheckoutView';

export const metadata: Metadata = {
  title: 'Book a Visit & Priority Token Checkout',
  description:
    'Schedule a private residence viewing or lock a refundable priority token hold with instant confirmation and timeline tracking.',
};

export default function BookPage() {
  const data = getPortalData();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B] flex items-center justify-center text-sm text-[#6B6B6B] dark:text-[#9DB4A0]">
          Preparing private booking desk...
        </div>
      }
    >
      <BookingCheckoutView properties={data.properties} agents={data.agents} />
    </Suspense>
  );
}
