import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import portalData from '../data/portal-data.json';
import type { Property } from './types';
import {
  calculateDistanceKm,
  countActiveFilters,
  createDefaultListingFilters,
  estimateTravelMetrics,
  filterListings,
  findSimilarProperties,
  formatCompactPinPrice,
  paginateItems,
  sortListings,
} from './listingFilter';

const properties = portalData.properties as unknown as Property[];

describe('listingFilter pure domain logic', () => {
  it('filters by mode, multiple property types, verifiedOnly, and amenities', () => {
    const base = createDefaultListingFilters('buy');
    const allBuy = filterListings(properties, base);
    assert.ok(allBuy.length >= 6);
    assert.ok(allBuy.every((p) => p.mode === 'buy'));

    const filtered = filterListings(properties, {
      ...base,
      types: ['Villa', 'Penthouse'],
      verifiedOnly: true,
      amenities: ['Infinity Pool'],
    });
    assert.ok(filtered.length >= 1);
    assert.ok(
      filtered.every(
        (p) =>
          (p.category === 'Villa' || p.category === 'Penthouse') &&
          p.verified &&
          p.amenities.includes('Infinity Pool')
      )
    );
  });

  it('filters by geographic map bounding box for "Search this area"', () => {
    const base = createDefaultListingFilters('buy');
    const nycBounds = {
      north: 40.82,
      south: 40.68,
      east: -73.92,
      west: -74.05,
    };
    const inNyc = filterListings(properties, {
      ...base,
      mapBounds: nycBounds,
    });
    assert.ok(inNyc.length >= 1);
    assert.ok(inNyc.every((p) => p.city === 'New York'));
  });

  it('sorts listings by price ascending, price descending, and area descending', () => {
    const buyProps = properties.filter((p) => p.mode === 'buy');
    const asc = sortListings(buyProps, 'price-asc');
    for (let i = 1; i < asc.length; i++) {
      assert.ok(asc[i].price >= asc[i - 1].price);
    }

    const desc = sortListings(buyProps, 'price-desc');
    for (let i = 1; i < desc.length; i++) {
      assert.ok(desc[i].price <= desc[i - 1].price);
    }

    const areaDesc = sortListings(buyProps, 'area-desc');
    for (let i = 1; i < areaDesc.length; i++) {
      assert.ok(areaDesc[i].sqft <= areaDesc[i - 1].sqft);
    }
  });

  it('paginates safely with clamped page bounds', () => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    const p1 = paginateItems(items, 1, 3);
    assert.deepEqual(p1.items, [1, 2, 3]);
    assert.equal(p1.totalPages, 3);

    const pOutOfRange = paginateItems(items, 99, 3);
    assert.equal(pOutOfRange.page, 3);
    assert.deepEqual(pOutOfRange.items, [7]);
  });

  it('counts active filters accurately', () => {
    const defaults = createDefaultListingFilters('rent');
    assert.equal(countActiveFilters(defaults), 0);

    const active = countActiveFilters({
      ...defaults,
      types: ['Penthouse', 'Villa'],
      verifiedOnly: true,
      minBedrooms: 3,
    });
    assert.equal(active, 4);
  });

  it('computes Haversine distance, travel metrics, compact pin price, and similar listings', () => {
    const km = calculateDistanceKm(
      { lat: 40.7195, lng: -74.0089 },
      { lat: 40.7233, lng: -74.003 }
    );
    assert.ok(km > 0.5 && km < 0.8);

    const travel = estimateTravelMetrics(km);
    assert.ok(travel.walkMinutes >= 5 && travel.walkMinutes <= 15);
    assert.ok(travel.driveMinutes >= 1 && travel.driveMinutes <= 5);

    assert.equal(formatCompactPinPrice(12_450_000, 'buy'), '$12.45M');
    assert.equal(formatCompactPinPrice(7_850_000, 'buy'), '$7.85M');
    assert.equal(formatCompactPinPrice(18_500, 'rent'), '$18.5k/mo');

    const similar = findSimilarProperties(properties[0], properties, 3);
    assert.equal(similar.length, 3);
    assert.ok(similar.every((p) => p.id !== properties[0].id));
  });

  it('filters buy listings by maximum monthly EMI ceiling', () => {
    const base = createDefaultListingFilters('buy');
    const under30k = filterListings(properties, {
      ...base,
      maxMonthlyEmiUsd: 30_000,
    });
    assert.ok(under30k.length >= 2);
    assert.ok(under30k.every((p) => p.price <= 4_500_000));
  });
});
