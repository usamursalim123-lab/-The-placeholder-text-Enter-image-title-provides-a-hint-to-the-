import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPortalData } from '@/lib/portalData';
import ListingsExplorer from '@/components/ListingsExplorer';

export const metadata: Metadata = {
  title: 'Buy Architectural Properties',
  description:
    'Browse curated villas, penthouses, houses, apartments, plots, and commercial properties for sale with live Google Maps clustering and regional mortgage filters.',
};

export default function BuyPage() {
  const data = getPortalData();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B]" />}>
      <ListingsExplorer mode="buy" properties={data.properties} />
    </Suspense>
  );
}
