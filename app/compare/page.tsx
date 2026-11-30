import React from 'react';
import type { Metadata } from 'next';
import { getPortalData } from '@/lib/portalData';
import CompareView from '@/components/CompareView';

export const metadata: Metadata = {
  title: 'Compare Properties',
  description:
    'Compare up to four curated residences side-by-side across pricing, monthly mortgage payments, floor area, regional metadata, and amenities.',
};

export default function ComparePage() {
  const data = getPortalData();
  return <CompareView properties={data.properties} />;
}
