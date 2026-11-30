import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import AdminDashboardView from '@/components/AdminDashboardView';

export const metadata: Metadata = {
  title: 'Admin Console · Mortgage Leads, Branding & Integrations',
  description:
    'Manage mortgage pre-approval leads, viewing RSVPs, white-label branding settings, and MLS/IDX data integrations.',
};

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B]" />}>
      <AdminDashboardView />
    </Suspense>
  );
}
