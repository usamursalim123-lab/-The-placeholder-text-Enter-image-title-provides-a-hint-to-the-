import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPortalData } from '@/lib/portalData';
import UserDashboardView from '@/components/UserDashboardView';

export const metadata: Metadata = {
  title: 'Client Dashboard',
  description:
    'Manage your bookings, visit schedule, wishlist, saved searches with alerts, enquiries, documents, notifications, and listed properties.',
};

export default function DashboardPage() {
  const data = getPortalData();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B] flex items-center justify-center text-sm text-[#6B6B6B] dark:text-[#9DB4A0]">
          Loading client dashboard...
        </div>
      }
    >
      <UserDashboardView properties={data.properties} />
    </Suspense>
  );
}
