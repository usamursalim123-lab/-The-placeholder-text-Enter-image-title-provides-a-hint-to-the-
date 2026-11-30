'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMap,
} from '@vis.gl/react-google-maps';
import { MarkerClusterer, type Marker } from '@googlemaps/markerclusterer';
import { ArrowUpRight, Compass, MapPin, RotateCcw, Search } from 'lucide-react';
import type { MapBounds, Property } from '@/lib/types';
import { formatPropertyPrice, formatUsdPrice } from '@/lib/currency';
import { calculateDefaultPropertyEmi } from '@/lib/mortgage';
import { usePortalStore } from './PortalStoreProvider';

interface ListingsMapViewProps {
  properties: Property[];
  activeBounds: MapBounds | null;
  onSearchThisArea: (bounds: MapBounds) => void;
  onClearBounds: () => void;
}

interface ClusteredPricePinsProps {
  properties: Property[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onBoundsChangedByUser: (bounds: MapBounds) => void;
}

function ClusteredPricePins({
  properties,
  selectedId,
  onSelect,
  onBoundsChangedByUser,
}: ClusteredPricePinsProps) {
  const map = useMap();
  const { currency, market } = usePortalStore();
  // Store markers in a ref to avoid triggering React state updates inside inline ref callbacks
  const markerMapRef = useRef<Record<string, Marker>>({});
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const syncRafRef = useRef<number | null>(null);

  const scheduleClusterSync = useCallback(() => {
    if (syncRafRef.current !== null) return;
    syncRafRef.current = window.requestAnimationFrame(() => {
      syncRafRef.current = null;
      const clusterer = clustererRef.current;
      if (!clusterer) return;
      clusterer.clearMarkers();
      const list = Object.values(markerMapRef.current);
      if (list.length > 0) {
        clusterer.addMarkers(list);
      }
    });
  }, []);

  useEffect(() => {
    if (!map) return;
    if (!clustererRef.current) {
      clustererRef.current = new MarkerClusterer({
        map,
        renderer: {
          render: ({ count, position }) => {
            const el = document.createElement('div');
            el.className =
              'flex items-center justify-center w-11 h-11 rounded-full bg-[#0B2B2B] text-[#FFFDF8] border-2 border-[#E8A34F] font-semibold text-xs shadow-lg';
            el.textContent = String(count);
            return new google.maps.marker.AdvancedMarkerElement({
              position,
              content: el,
              zIndex: 1000 + count,
            });
          },
        },
      });
    }
    scheduleClusterSync();
    return () => {
      if (syncRafRef.current !== null) {
        window.cancelAnimationFrame(syncRafRef.current);
        syncRafRef.current = null;
      }
      clustererRef.current?.clearMarkers();
    };
  }, [map, scheduleClusterSync]);

  // Fit bounds when property set changes meaningfully
  const prevKeyRef = useRef<string>('');
  useEffect(() => {
    if (!map) return;
    const key = properties.map((p) => p.id).join(',');
    if (prevKeyRef.current === key) return;
    prevKeyRef.current = key;

    if (properties.length === 0) {
      map.panTo({ lat: market.mapCenter.lat, lng: market.mapCenter.lng });
      map.setZoom(market.mapCenter.zoom);
      return;
    }

    if (properties.length === 1) {
      map.panTo({ lat: properties[0].lat, lng: properties[0].lng });
      map.setZoom(13);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    properties.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
    map.fitBounds(bounds, 56);
  }, [map, properties, market.mapCenter.lat, market.mapCenter.lng, market.mapCenter.zoom]);

  // Track idle bounds so "Search this area" uses the exact visible viewport
  useEffect(() => {
    if (!map) return;
    const listener = map.addListener('idle', () => {
      const b = map.getBounds();
      if (!b) return;
      const ne = b.getNorthEast();
      const sw = b.getSouthWest();
      onBoundsChangedByUser({
        north: ne.lat(),
        south: sw.lat(),
        east: ne.lng(),
        west: sw.lng(),
      });
    });
    return () => google.maps.event.removeListener(listener);
  }, [map, onBoundsChangedByUser]);

  const setMarkerRef = useCallback(
    (marker: Marker | null, id: string) => {
      const current = markerMapRef.current[id];
      if ((marker && current === marker) || (!marker && !current)) {
        return;
      }
      if (marker) {
        markerMapRef.current[id] = marker;
      } else {
        delete markerMapRef.current[id];
      }
      scheduleClusterSync();
    },
    [scheduleClusterSync]
  );

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedId) ?? null,
    [properties, selectedId]
  );

  return (
    <>
      {properties.map((property) => {
        const isSelected = property.id === selectedId;
        const pinPrice = formatPropertyPrice(
          property.price,
          property.mode,
          currency,
          market,
          { compact: true }
        );
        return (
          <AdvancedMarker
            key={property.id}
            position={{ lat: property.lat, lng: property.lng }}
            ref={(marker) => setMarkerRef(marker, property.id)}
            onClick={() => onSelect(property.id)}
            zIndex={isSelected ? 500 : 10}
          >
            <div
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold tabular-nums shadow-md border transition-transform duration-150 cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-[#C8643C] text-[#FFFDF8] border-[#FFFDF8] scale-110'
                  : 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]/60 hover:bg-[#123C3A] hover:scale-105'
              }`}
            >
              {pinPrice}
            </div>
          </AdvancedMarker>
        );
      })}

      {selectedProperty && (
        <InfoWindow
          position={{ lat: selectedProperty.lat, lng: selectedProperty.lng }}
          pixelOffset={[0, -34]}
          onCloseClick={() => onSelect(null)}
        >
          <div className="w-[248px] text-[#1B1B1B] font-sans">
            <div className="relative h-28 w-full rounded-lg overflow-hidden mb-2.5 bg-[#123C3A]">
              <Image
                src={selectedProperty.image}
                alt={selectedProperty.title}
                fill
                sizes="248px"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-[11px] font-medium text-[#6B6B6B]">
              {selectedProperty.neighborhood} · {selectedProperty.city}
            </p>
            <h4 className="font-display text-base font-semibold text-[#0B2B2B] leading-snug mt-0.5">
              {selectedProperty.title}
            </h4>
            <p className="text-sm font-bold text-[#C8643C] mt-1 tabular-nums">
              {formatPropertyPrice(
                selectedProperty.price,
                selectedProperty.mode,
                currency,
                market,
                { compact: selectedProperty.price >= 1_000_000 }
              )}
            </p>
            {selectedProperty.mode === 'buy' && (
              <p className="text-[11px] text-[#6B6B6B] tabular-nums">
                Monthly payment from{' '}
                {formatUsdPrice(
                  calculateDefaultPropertyEmi(
                    selectedProperty.price,
                    market.mortgage.defaultDownPaymentPercent,
                    market.mortgage.defaultRate,
                    market.mortgage.defaultTenureYears
                  ),
                  currency,
                  { compact: true, locale: market.locale }
                )}
                /mo
              </p>
            )}
            <Link
              href={`/properties/${selectedProperty.id}`}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0B2B2B] hover:text-[#C8643C]"
            >
              <span>View Full Residence</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export default function ListingsMapView({
  properties,
  activeBounds,
  onSearchThisArea,
  onClearBounds,
}: ListingsMapViewProps) {
  const { currency, market } = usePortalStore();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const [selectedId, setSelectedId] = useState<string | null>(
    properties[0]?.id ?? null
  );
  const [pendingBounds, setPendingBounds] = useState<MapBounds | null>(null);

  const selectedFallback =
    properties.find((p) => p.id === selectedId) ?? properties[0] ?? null;

  const initialCenter = useMemo(() => {
    if (properties.length === 0) {
      return { lat: market.mapCenter.lat, lng: market.mapCenter.lng };
    }
    const avgLat =
      properties.reduce((sum, p) => sum + p.lat, 0) / properties.length;
    const avgLng =
      properties.reduce((sum, p) => sum + p.lng, 0) / properties.length;
    return { lat: avgLat, lng: avgLng };
  }, [properties, market.mapCenter.lat, market.mapCenter.lng]);

  const handleApplySearchArea = () => {
    if (pendingBounds) {
      onSearchThisArea(pendingBounds);
    } else if (properties.length > 0) {
      const lats = properties.map((p) => p.lat);
      const lngs = properties.map((p) => p.lng);
      onSearchThisArea({
        north: Math.max(...lats) + 0.5,
        south: Math.min(...lats) - 0.5,
        east: Math.max(...lngs) + 0.5,
        west: Math.min(...lngs) - 0.5,
      });
    }
  };

  if (!apiKey) {
    const focus = selectedFallback ?? {
      lat: market.mapCenter.lat,
      lng: market.mapCenter.lng,
    };
    const embedSrc = `https://maps.google.com/maps?q=${focus.lat},${focus.lng}&z=12&output=embed`;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 bg-[#123C3A] min-h-[520px]">
          <iframe
            title="Property Map Preview"
            src={embedSrc}
            className="w-full h-[520px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto bg-[#0B2B2B]/90 backdrop-blur-md text-[#FFFDF8] px-3.5 py-2 rounded-xl text-xs border border-[#F3EBDD]/18">
              Set <code className="text-[#E8A34F]">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>{' '}
              for live interactive clustering &amp; pin overlays.
            </div>
            {activeBounds && (
              <button
                type="button"
                onClick={onClearBounds}
                className="pointer-events-auto h-9 px-3.5 rounded-xl bg-[#FFFDF8] text-[#0B2B2B] text-xs font-semibold shadow-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Map Bounds</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3 max-h-[520px] overflow-y-auto pr-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C8643C] dark:text-[#E8A34F]">
            Mapped Residences ({properties.length})
          </p>
          {properties.map((p) => {
            const active = p.id === selectedFallback?.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]'
                    : 'card-surface hover:border-[#C8643C]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold leading-snug">{p.title}</p>
                    <p
                      className={`text-xs mt-0.5 ${
                        active ? 'text-[#9DB4A0]' : 'text-[#6B6B6B] dark:text-[#A9BBB4]'
                      }`}
                    >
                      {p.neighborhood}, {p.city}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      active ? 'text-[#E8A34F]' : 'text-[#C8643C] dark:text-[#E8A34F]'
                    }`}
                  >
                    {formatPropertyPrice(p.price, p.mode, currency, market, {
                      compact: true,
                    })}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="opacity-75 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                  </span>
                  <Link
                    href={`/properties/${p.id}`}
                    className="font-semibold underline hover:text-[#E8A34F]"
                  >
                    Inspect
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 shadow-[0_18px_48px_-20px_rgba(11,43,43,0.3)] bg-[#123C3A]">
      {/* Floating "Search this area" & Bounds Control Bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={handleApplySearchArea}
          className="h-10 px-4 rounded-xl bg-[#0B2B2B]/94 hover:bg-[#0B2B2B] text-[#FFFDF8] border border-[#E8A34F]/50 text-xs font-semibold shadow-lg backdrop-blur-md inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
        >
          <Search className="w-3.5 h-3.5 text-[#E8A34F]" />
          <span>Search this area</span>
        </button>
        {activeBounds && (
          <button
            type="button"
            onClick={onClearBounds}
            className="h-10 px-3.5 rounded-xl bg-[#FFFDF8]/95 text-[#0B2B2B] border border-[#0B2B2B]/15 text-xs font-semibold shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Area</span>
          </button>
        )}
      </div>

      {/* Bottom-left Legend */}
      <div className="absolute bottom-4 left-4 z-20 hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0B2B2B]/88 text-[#F3EBDD] text-xs backdrop-blur-md border border-[#F3EBDD]/15">
        <Compass className="w-3.5 h-3.5 text-[#E8A34F]" />
        <span>
          {properties.length} {properties.length === 1 ? 'residence' : 'residences'} mapped · Click any price pin
        </span>
      </div>

      <div className="w-full h-[580px]">
        <APIProvider apiKey={apiKey} libraries={['marker']}>
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={initialCenter}
            defaultZoom={market.mapCenter.zoom}
            gestureHandling="greedy"
            disableDefaultUI={false}
            streetViewControl={false}
            mapTypeControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            <ClusteredPricePins
              properties={properties}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onBoundsChangedByUser={setPendingBounds}
            />
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
}
