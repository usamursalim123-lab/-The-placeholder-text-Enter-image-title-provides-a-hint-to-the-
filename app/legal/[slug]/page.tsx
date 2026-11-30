import React from 'react';
import { notFound } from 'next/navigation';
import LegalDocumentView, { type LegalSlug } from '@/components/LegalDocumentView';

const VALID_SLUGS: LegalSlug[] = [
  'privacy',
  'terms',
  'fair-housing',
  'accessibility',
];

export function generateStaticParams() {
  return VALID_SLUGS.map((slug) => ({ slug }));
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!VALID_SLUGS.includes(slug as LegalSlug)) {
    notFound();
  }
  return <LegalDocumentView slug={slug as LegalSlug} />;
}
