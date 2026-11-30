import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPortalData, getPropertyById } from '@/lib/portalData';
import { findSimilarProperties } from '@/lib/listingFilter';
import PropertyDetailView from '@/components/PropertyDetailView';

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PropertyPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = getPropertyById(id);
  if (!property) {
    return { title: 'Residence Not Found — Vespera' };
  }
  return {
    title: `${property.title} (${property.city}) — Vespera`,
    description: property.subtitle,
  };
}

export default async function PropertyDetailPage({ params }: PropertyPageProps) {
  const { id } = await params;
  const data = getPortalData();
  const property = data.properties.find((p) => p.id === id);

  if (!property) {
    notFound();
  }

  const agent =
    data.agents.find((a) => a.id === property.agentId) ?? data.agents[0];
  const similarProperties = findSimilarProperties(property, data.properties, 3);

  return (
    <PropertyDetailView
      property={property}
      agent={agent}
      similarProperties={similarProperties}
    />
  );
}
