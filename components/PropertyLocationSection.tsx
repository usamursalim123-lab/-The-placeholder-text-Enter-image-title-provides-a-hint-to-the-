'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Car,
  Compass,
  ExternalLink,
  Footprints,
  GraduationCap,
  Hospital,
  MapPin,
  ShoppingBag,
  TrainFront,
  Trees,
  UtensilsCrossed,
} from 'lucide-react';
import type { Property } from '@/lib/types';
import { calculateDistanceKm, estimateTravelMetrics } from '@/lib/listingFilter';
import { usePortalStore } from './PortalStoreProvider';

interface PropertyLocationSectionProps {
  property: Property;
}

type NearbyCategoryId =
  | 'schools'
  | 'hospitals'
  | 'metro'
  | 'malls'
  | 'restaurants'
  | 'parks';

interface NearbyCategoryConfig {
  id: NearbyCategoryId;
  label: string;
  primaryTypes: string[];
  queryTerm: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NEARBY_CATEGORIES: NearbyCategoryConfig[] = [
  {
    id: 'schools',
    label: 'Schools',
    primaryTypes: ['school', 'university'],
    queryTerm: 'schools',
    icon: GraduationCap,
  },
  {
    id: 'hospitals',
    label: 'Hospitals',
    primaryTypes: ['hospital', 'doctor'],
    queryTerm: 'hospitals',
    icon: Hospital,
  },
  {
    id: 'metro',
    label: 'Metro',
    primaryTypes: ['subway_station', 'transit_station', 'train_station'],
    queryTerm: 'metro+stations',
    icon: TrainFront,
  },
  {
    id: 'malls',
    label: 'Malls',
    primaryTypes: ['shopping_mall', 'department_store'],
    queryTerm: 'shopping+malls',
    icon: ShoppingBag,
  },
  {
    id: 'restaurants',
    label: 'Restaurants',
    primaryTypes: ['restaurant', 'cafe'],
    queryTerm: 'restaurants',
    icon: UtensilsCrossed,
  },
  {
    id: 'parks',
    label: 'Parks',
    primaryTypes: ['park', 'national_park'],
    queryTerm: 'parks',
    icon: Trees,
  },
];

interface NearbyPlaceItem {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  googleMapsUri?: string;
  distanceLabel: string;
  walkMinutes: number;
  driveMinutes: number;
}

interface NearbyPlacesControllerProps {
  property: Property;
  category: NearbyCategoryConfig;
  selectedPlaceId: string | null;
  onSelectPlace: (id: string | null) => void;
  onResultsChange: (items: NearbyPlaceItem[], loading: boolean, error: string | null) => void;
}

function NearbyPlacesController({
  property,
  category,
  selectedPlaceId,
  onSelectPlace,
  onResultsChange,
}: NearbyPlacesControllerProps) {
  const { areaUnit } = usePortalStore();
  const isMetric = areaUnit === 'sqm';
  const placesLib = useMapsLibrary('places');
  const [places, setPlaces] = useState<NearbyPlaceItem[]>([]);

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    async function fetchNearby() {
      onResultsChange([], true, null);
      try {
        const PlaceClass = placesLib!.Place;
        const RankPref = placesLib!.SearchNearbyRankPreference;

        const request: google.maps.places.SearchNearbyRequest & {
          internalUsageAttributionIds?: string[];
        } = {
          fields: ['displayName', 'location', 'formattedAddress', 'googleMapsURI'],
          locationRestriction: {
            center: { lat: property.lat, lng: property.lng },
            radius: 5000,
          },
          includedPrimaryTypes: category.primaryTypes,
          maxResultCount: 6,
          rankPreference: RankPref.DISTANCE,
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        };

        const response = await PlaceClass.searchNearby(request);
        if (cancelled) return;

        const mapped: NearbyPlaceItem[] = (response.places ?? [])
          .filter((p) => Boolean(p.location))
          .map((p, idx) => {
            const lat = p.location!.lat();
            const lng = p.location!.lng();
            const km = calculateDistanceKm(
              { lat: property.lat, lng: property.lng },
              { lat, lng }
            );
            const metrics = estimateTravelMetrics(km, isMetric);
            return {
              id: p.id || `${category.id}-${idx}`,
              name: p.displayName || 'Nearby Place',
              address: p.formattedAddress || property.city,
              lat,
              lng,
              googleMapsUri: p.googleMapsURI ?? undefined,
              ...metrics,
            };
          });

        setPlaces(mapped);
        onResultsChange(mapped, false, null);
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (/RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|quota/i.test(msg)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setPlaces([]);
        onResultsChange(
          [],
          false,
          'Nearby Places could not be retrieved right now. Open Google Maps below to inspect surroundings.'
        );
      }
    }

    fetchNearby();
    return () => {
      cancelled = true;
    };
  }, [placesLib, property.lat, property.lng, property.city, category, onResultsChange, isMetric]);

  const activePlace = places.find((p) => p.id === selectedPlaceId) ?? null;

  return (
    <>
      {/* Exact Property Pin */}
      <AdvancedMarker
        position={{ lat: property.lat, lng: property.lng }}
        zIndex={100}
      >
        <div className="px-3 py-1.5 rounded-xl bg-[#C8643C] text-[#FFFDF8] border-2 border-[#FFFDF8] text-xs font-semibold shadow-lg whitespace-nowrap">
          {property.title}
        </div>
      </AdvancedMarker>

      {/* Nearby Place Pins */}
      {places.map((place, index) => (
        <AdvancedMarker
          key={place.id}
          position={{ lat: place.lat, lng: place.lng }}
          onClick={() => onSelectPlace(place.id)}
          zIndex={selectedPlaceId === place.id ? 90 : 20}
        >
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border-2 shadow-md cursor-pointer transition-transform ${
              selectedPlaceId === place.id
                ? 'bg-[#E8A34F] text-[#0B2B2B] border-[#0B2B2B] scale-110'
                : 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]'
            }`}
          >
            {index + 1}
          </div>
        </AdvancedMarker>
      ))}

      {activePlace && (
        <InfoWindow
          position={{ lat: activePlace.lat, lng: activePlace.lng }}
          pixelOffset={[0, -28]}
          onCloseClick={() => onSelectPlace(null)}
        >
          <div className="text-xs text-[#1B1B1B] max-w-[220px] font-sans">
            <p className="font-semibold text-[#0B2B2B] text-sm">{activePlace.name}</p>
            <p className="text-[#6B6B6B] mt-0.5">{activePlace.address}</p>
            <p className="mt-1.5 font-medium text-[#C8643C]">
              {activePlace.distanceLabel} · {activePlace.walkMinutes} min walk ·{' '}
              {activePlace.driveMinutes} min drive
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function StreetViewPanel({ property }: { property: Property }) {
  const streetViewLib = useMapsLibrary('streetView');
  const panoRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    if (!streetViewLib || !panoRef.current) return;
    let cancelled = false;

    const svService = new streetViewLib.StreetViewService();
    svService
      .getPanorama({
        location: { lat: property.lat, lng: property.lng },
        radius: 300,
      })
      .then(({ data }) => {
        if (cancelled || !panoRef.current || !data.location?.pano) {
          if (!cancelled) setStatus('unavailable');
          return;
        }
        new streetViewLib.StreetViewPanorama(panoRef.current, {
          pano: data.location.pano,
          pov: { heading: 120, pitch: 2 },
          addressControl: true,
          zoomControl: true,
          fullscreenControl: true,
          enableCloseButton: false,
        });
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('unavailable');
      });

    return () => {
      cancelled = true;
    };
  }, [streetViewLib, property.lat, property.lng]);

  return (
    <div className="relative w-full h-[400px] bg-[#0B2B2B] rounded-xl overflow-hidden">
      <div ref={panoRef} className="w-full h-full" />
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B2B2B]/85 text-[#F3EBDD] text-xs font-medium">
          Checking Google Street View coverage around {property.neighborhood}…
        </div>
      )}
      {status === 'unavailable' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-[#0B2B2B]/92 text-[#F3EBDD]">
          <Compass className="w-8 h-8 text-[#E8A34F] mb-3" />
          <p className="font-display text-xl text-[#FFFDF8]">
            Private Gated Street View Restricted
          </p>
          <p className="text-xs text-[#9DB4A0] max-w-sm mt-1.5">
            Direct street-level photography is not available within 300m of this private estate coordinate.
          </p>
          <a
            href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${property.lat},${property.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span>Open Street View in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}

export default function PropertyLocationSection({
  property,
}: PropertyLocationSectionProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const [viewTab, setViewTab] = useState<'nearby' | 'streetview'>('nearby');
  const [activeCategoryId, setActiveCategoryId] =
    useState<NearbyCategoryId>('schools');
  const [nearbyItems, setNearbyItems] = useState<NearbyPlaceItem[]>([]);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  const activeCategory =
    NEARBY_CATEGORIES.find((c) => c.id === activeCategoryId) ??
    NEARBY_CATEGORIES[0];

  const handleResultsChange = React.useCallback(
    (items: NearbyPlaceItem[], loading: boolean, error: string | null) => {
      setNearbyItems(items);
      setLoadingNearby(loading);
      setNearbyError(error);
    },
    []
  );

  const openInMapsUrl = `https://www.google.com/maps/search/?api=1&query=${property.lat},${property.lng}`;
  const embedFallbackUrl = `https://maps.google.com/maps?q=${property.lat},${property.lng}&z=15&output=embed`;

  return (
    <section
      id="location"
      aria-label="Property location, nearby amenities, and street view"
      className="card-surface rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
            Neighborhood &amp; Connectivity
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
            Location &amp; Nearby Essentials
          </h2>
          <p className="mt-1.5 text-sm text-[#6B6B6B] dark:text-[#A9BBB4] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] shrink-0" />
            <span>{property.address}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
            <button
              type="button"
              onClick={() => setViewTab('nearby')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewTab === 'nearby'
                  ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                  : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
              }`}
            >
              Map &amp; Nearby
            </button>
            <button
              type="button"
              onClick={() => setViewTab('streetview')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewTab === 'streetview'
                  ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                  : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
              }`}
            >
              Street View
            </button>
          </div>

          <a
            href={openInMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Category Pills for Nearby */}
      {viewTab === 'nearby' && (
        <div className="px-6 pt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {NEARBY_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategoryId(cat.id);
                  setSelectedPlaceId(null);
                }}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                  active
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                    : 'bg-transparent text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Map / Street View Stage */}
      <div className="p-6">
        {!apiKey ? (
          /* Graceful Google Maps Embed fallback when no API key is set */
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 bg-[#123C3A]">
              <iframe
                title={`${property.title} Google Maps location`}
                src={embedFallbackUrl}
                className="w-full h-[380px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/55 text-xs">
              <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                Live Places API (New) nearby lookup and embedded Street View activate automatically once{' '}
                <code className="text-[#C8643C] dark:text-[#E8A34F]">VITE_GOOGLE_MAPS_API_KEY</code> is configured.
              </p>
              <a
                href={`https://www.google.com/maps/search/${activeCategory.queryTerm}/@${property.lat},${property.lng},14z`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Search Nearby {activeCategory.label} on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <APIProvider apiKey={apiKey} libraries={['marker', 'places', 'streetView']}>
            {viewTab === 'streetview' ? (
              <StreetViewPanel property={property} />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 h-[380px] rounded-xl overflow-hidden border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15">
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={{ lat: property.lat, lng: property.lng }}
                    defaultZoom={14}
                    gestureHandling="greedy"
                    mapTypeControl={false}
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    className="w-full h-full"
                  >
                    <NearbyPlacesController
                      property={property}
                      category={activeCategory}
                      selectedPlaceId={selectedPlaceId}
                      onSelectPlace={setSelectedPlaceId}
                      onResultsChange={handleResultsChange}
                    />
                  </GoogleMap>
                </div>

                {/* Live Nearby Results with Distance & Walk/Drive Time */}
                <div className="lg:col-span-5 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="font-semibold uppercase tracking-[0.16em] text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Nearest {activeCategory.label}
                    </span>
                    <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Within 5 km
                    </span>
                  </div>

                  {loadingNearby && (
                    <div className="space-y-2.5">
                      {[1, 2, 3].map((k) => (
                        <div
                          key={k}
                          className="h-16 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/60 animate-pulse"
                        />
                      ))}
                    </div>
                  )}

                  {!loadingNearby && nearbyError && (
                    <div className="p-4 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/60 text-xs text-[#6B6B6B] dark:text-[#A9BBB4]">
                      {nearbyError}
                    </div>
                  )}

                  {!loadingNearby && !nearbyError && nearbyItems.length === 0 && (
                    <div className="p-4 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/60 text-xs text-[#6B6B6B] dark:text-[#A9BBB4]">
                      No {activeCategory.label.toLowerCase()} found within 5 km of this private estate.
                    </div>
                  )}

                  {!loadingNearby &&
                    nearbyItems.map((item, idx) => {
                      const active = selectedPlaceId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPlaceId(item.id)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]'
                              : 'bg-[#F3EBDD]/45 dark:bg-[#0B2B2B]/50 border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14 hover:border-[#C8643C]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">
                                {idx + 1}. {item.name}
                              </p>
                              <p
                                className={`text-xs mt-0.5 truncate ${
                                  active
                                    ? 'text-[#9DB4A0]'
                                    : 'text-[#6B6B6B] dark:text-[#A9BBB4]'
                                }`}
                              >
                                {item.address}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-bold tabular-nums shrink-0 ${
                                active
                                  ? 'text-[#E8A34F]'
                                  : 'text-[#C8643C] dark:text-[#E8A34F]'
                              }`}
                            >
                              {item.distanceLabel}
                            </span>
                          </div>
                          <div
                            className={`mt-2 flex items-center gap-4 text-[11px] tabular-nums ${
                              active
                                ? 'text-[#F3EBDD]/85'
                                : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Footprints className="w-3 h-3" />
                              {item.walkMinutes} min walk
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Car className="w-3 h-3" />
                              {item.driveMinutes} min drive
                            </span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </APIProvider>
        )}
      </div>
    </section>
  );
}
