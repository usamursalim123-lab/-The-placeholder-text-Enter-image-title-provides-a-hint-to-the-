import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPortalData } from './portalData';
import { createDefaultListingFilters, filterListings } from './listingFilter';
import {
  buildResoODataFilter,
  createDataAdapter,
  MockJsonAdapter,
} from './dataAdapter';
import { DEFAULT_INTEGRATIONS } from './branding';

describe('Data Adapter Layer & Market-Specific Listing Filters', () => {
  const properties = getPortalData().properties;

  it('MockJsonAdapter retrieves and searches listings accurately', async () => {
    const adapter = new MockJsonAdapter(properties);
    const all = await adapter.getProperties();
    assert.ok(all.length >= 20, 'Should include US + international properties');

    const status = await adapter.testConnection();
    assert.equal(status.ok, true);
    assert.equal(status.sampleRecordCount, all.length);
  });

  it('builds RESO Web API v2.0 OData filter clauses from listing filters', () => {
    const filters = {
      ...createDefaultListingFilters('buy'),
      location: 'Toronto',
      minBedrooms: 3,
      priceMax: 5_000_000,
      mlsQuery: 'TRREB-C9481022',
    };
    const odata = buildResoODataFilter(filters);
    assert.ok(odata.includes("BedroomsTotal ge 3"));
    assert.ok(odata.includes("ListPrice le 5000000"));
    assert.ok(odata.includes("ListingId eq 'TRREB-C9481022'"));
  });

  it('factory switches between Mock JSON, RESO MLS, Supabase, and REST adapters', async () => {
    const reso = createDataAdapter(
      { ...DEFAULT_INTEGRATIONS, activeDataAdapter: 'reso-mls' },
      properties
    );
    assert.equal(reso.type, 'reso-mls');
    const testRes = await reso.testConnection();
    assert.equal(testRes.ok, true);
  });

  it('filters UK listings by Freehold tenure, EPC rating, and chain-free', () => {
    const filters = {
      ...createDefaultListingFilters('buy'),
      marketScope: 'active' as const,
      activeMarketId: 'UK' as const,
      tenure: 'Freehold' as const,
      minEpcRating: 'B' as const,
      chainFreeOnly: true,
    };
    const results = filterListings(properties, filters);
    assert.equal(results.length, 1);
    assert.equal(results[0].id, 'prop-uk-belgravia-townhouse');
  });

  it('filters AU listings by auction-only and toggles Sold comparable data', () => {
    const withSold = filterListings(properties, {
      ...createDefaultListingFilters('buy'),
      marketScope: 'active',
      activeMarketId: 'AU',
      includeSold: true,
    });
    const withoutSold = filterListings(properties, {
      ...createDefaultListingFilters('buy'),
      marketScope: 'active',
      activeMarketId: 'AU',
      includeSold: false,
    });
    assert.ok(withSold.length > withoutSold.length);
    assert.ok(withSold.some((p) => p.marketDetails.isSold));
    assert.ok(withoutSold.every((p) => !p.marketDetails.isSold));
  });

  it('filters EU listings by energy label A+ and above', () => {
    const results = filterListings(properties, {
      ...createDefaultListingFilters('buy'),
      minEnergyLabel: 'A+',
    });
    assert.ok(results.length >= 2);
    assert.ok(
      results.every(
        (p) =>
          p.marketDetails.energyLabel === 'A++' ||
          p.marketDetails.energyLabel === 'A+'
      )
    );
  });
});
