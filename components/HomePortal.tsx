'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PortalData, PropertyCategory, SearchFilters } from '@/lib/types';
import {
  DEFAULT_FILTERS,
  countPropertiesByCategory,
  countPropertiesByCity,
  filterProperties,
} from '@/lib/propertyFilter';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import FeaturedProperties from './FeaturedProperties';
import BrowseSection from './BrowseSection';
import WhyChooseAndProcess from './WhyChooseAndProcess';
import NewLaunchesSection from './NewLaunchesSection';
import EmiCalculatorSection from './EmiCalculatorSection';
import AgentsAndProof from './AgentsAndProof';
import JournalAndCta from './JournalAndCta';
import Footer from './Footer';
import PortalModals, { type ActiveModal } from './PortalModals';

interface HomePortalProps {
  data: PortalData;
}

export default function HomePortal({ data }: HomePortalProps) {
  const router = useRouter();
  const {
    savedIds,
    toggleSave,
    signedInUser,
    signIn,
    signOut,
    openAuthModal,
    openListPropertyModal,
  } = usePortalStore();

  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [requestedBrochures, setRequestedBrochures] = useState<Set<string>>(
    () => new Set()
  );
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const scrollToProperties = useCallback(() => {
    const target = document.getElementById('properties');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSearchSubmit = useCallback(
    (nextFilters: SearchFilters) => {
      setFilters(nextFilters);
      const params = new URLSearchParams();
      if (nextFilters.location.trim()) params.set('location', nextFilters.location.trim());
      if (nextFilters.category !== 'All') params.set('type', nextFilters.category);
      if (nextFilters.bedrooms !== 'any') params.set('beds', nextFilters.bedrooms);
      const basePath = nextFilters.mode === 'rent' ? '/rent' : '/buy';
      const qs = params.toString();
      router.push(qs ? `${basePath}?${qs}` : basePath);
    },
    [router]
  );

  const handleSelectCategory = useCallback(
    (category: PropertyCategory) => {
      setFilters((prev) => ({
        ...prev,
        mode: 'buy',
        category: prev.category === category ? 'All' : category,
      }));
      scrollToProperties();
    },
    [scrollToProperties]
  );

  const handleSelectCity = useCallback(
    (city: string) => {
      setFilters((prev) => ({
        ...prev,
        location: prev.location.toLowerCase() === city.toLowerCase() ? '' : city,
      }));
      scrollToProperties();
    },
    [scrollToProperties]
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const filteredProperties = useMemo(
    () => filterProperties(data.properties, filters),
    [data.properties, filters]
  );

  const categoryCounts = useMemo(
    () => countPropertiesByCategory(data.properties),
    [data.properties]
  );

  const cityCounts = useMemo(
    () => countPropertiesByCity(data.properties),
    [data.properties]
  );

  const spotlightProperty =
    data.properties.find((p) => p.heroSpotlight) ?? data.properties[0];
  const secondarySpotlight =
    data.properties.find((p) => p.id !== spotlightProperty.id) ??
    data.properties[1];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        transparentOverHero
        onOpenAuth={openAuthModal}
        onOpenListProperty={openListPropertyModal}
      />

      <main className="flex-1">
        <HeroSection
          stats={data.stats}
          spotlightProperty={spotlightProperty}
          secondarySpotlight={secondarySpotlight}
          filters={filters}
          onFiltersChange={setFilters}
          onSearchSubmit={handleSearchSubmit}
          onExploreClick={() => router.push('/buy')}
          onListPropertyClick={openListPropertyModal}
          onSelectProperty={(property) => router.push(`/properties/${property.id}`)}
        />

        <FeaturedProperties
          properties={filteredProperties}
          filters={filters}
          savedIds={savedIds}
          onToggleSave={toggleSave}
          onSelectProperty={(property) => router.push(`/properties/${property.id}`)}
          onResetFilters={handleResetFilters}
          onModeQuickSwitch={(mode) =>
            setFilters((prev) => ({ ...prev, mode, budget: 'any' }))
          }
        />

        <BrowseSection
          categories={data.categories}
          cities={data.cities}
          categoryCounts={categoryCounts}
          cityCounts={cityCounts}
          activeCategory={filters.category}
          activeLocation={filters.location}
          onSelectCategory={handleSelectCategory}
          onSelectCity={handleSelectCity}
        />

        <WhyChooseAndProcess
          whyChooseUs={data.whyChooseUs}
          howItWorks={data.howItWorks}
        />

        <NewLaunchesSection
          launches={data.newLaunches}
          requestedBrochures={requestedBrochures}
          onRequestBrochure={(launch) => setActiveModal({ type: 'launch', launch })}
        />

        <EmiCalculatorSection
          onScheduleFinancingCall={(monthlyEmi, propertyPrice) =>
            setActiveModal({ type: 'financing', monthlyEmi, propertyPrice })
          }
        />

        <AgentsAndProof
          agents={data.agents}
          testimonials={data.testimonials}
          partners={data.partners}
          onConsultAgent={(agent) => setActiveModal({ type: 'agent', agent })}
        />

        <JournalAndCta
          articles={data.articles}
          onSelectArticle={(article) => setActiveModal({ type: 'article', article })}
          onExploreClick={() => router.push('/buy')}
          onListPropertyClick={openListPropertyModal}
        />
      </main>

      <Footer
        onOpenListProperty={openListPropertyModal}
        onOpenAuth={openAuthModal}
        onSelectCity={handleSelectCity}
      />

      <PortalModals
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        properties={data.properties}
        savedIds={savedIds}
        onToggleSave={toggleSave}
        onSelectProperty={(property) => {
          setActiveModal(null);
          router.push(`/properties/${property.id}`);
        }}
        signedInUser={signedInUser}
        onSignIn={signIn}
        onSignOut={signOut}
        onCompleteLaunchRequest={(launchId) =>
          setRequestedBrochures((prev) => new Set(prev).add(launchId))
        }
      />
    </div>
  );
}
