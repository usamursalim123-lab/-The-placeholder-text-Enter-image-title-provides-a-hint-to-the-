import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPortalData } from '@/lib/portalData';
import ListingsExplorer from '@/components/ListingsExplorer';

export const metadata: Metadata = {
  title: 'Rent & Lease Architectural Residences — Vespera',
  description:
    'Explore furnished villas, executive penthouses, alpine houses, and boutique commercial spaces available for lease.',
};

export default function RentPage() {
  const data = getPortalData();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B]" />}>
      <ListingsExplorer mode="rent" properties={data.properties} />
    </Suspense>
  );
}
