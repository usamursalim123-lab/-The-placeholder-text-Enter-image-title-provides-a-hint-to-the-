import test from 'node:test';
import assert from 'node:assert/strict';
import portalData from '../data/portal-data.json';
import type { Property } from './types';
import {
  DEFAULT_FILTERS,
  countPropertiesByCategory,
  countPropertiesByCity,
  filterProperties,
  isFilterActive,
  validateEmail,
  validateInquiryForm,
} from './propertyFilter';

const properties = portalData.properties as Property[];

test('filters buy vs rent properties accurately', () => {
  const buyList = filterProperties(properties, { ...DEFAULT_FILTERS, mode: 'buy' });
  const rentList = filterProperties(properties, { ...DEFAULT_FILTERS, mode: 'rent' });

  assert.ok(buyList.length >= 6);
  assert.ok(rentList.length >= 3);
  assert.ok(buyList.every((p) => p.mode === 'buy'));
  assert.ok(rentList.every((p) => p.mode === 'rent'));
});

test('filters by location, category, budget, and minimum bedrooms', () => {
  const miamiVillas = filterProperties(properties, {
    mode: 'buy',
    location: 'Miami',
    category: 'Villa',
    budget: '5m-10m',
    bedrooms: '4',
  });

  assert.equal(miamiVillas.length, 1);
  assert.equal(miamiVillas[0].id, 'prop-travertine-villa');

  const noMatch = filterProperties(properties, {
    mode: 'buy',
    location: 'Reykjavik',
    category: 'All',
    budget: 'any',
    bedrooms: 'any',
  });
  assert.equal(noMatch.length, 0);
});

test('detects active filters and aggregates category & city counts', () => {
  assert.equal(isFilterActive(DEFAULT_FILTERS), false);
  assert.equal(isFilterActive({ ...DEFAULT_FILTERS, category: 'Villa' }), true);
  assert.equal(isFilterActive({ ...DEFAULT_FILTERS, mode: 'rent' }), true);

  const byCategory = countPropertiesByCategory(properties);
  assert.ok(byCategory.Villa >= 2);
  assert.ok(byCategory.Apartment >= 2);
  assert.ok(byCategory.Plot >= 1);
  assert.ok(byCategory.Commercial >= 1);

  const byCity = countPropertiesByCity(properties);
  assert.ok(byCity['New York'] >= 2);
  assert.ok(byCity['Miami'] >= 2);
});

test('validates emails and inquiry form fields strictly', () => {
  assert.equal(validateEmail('client@vesperaestates.com'), true);
  assert.equal(validateEmail('invalid-email'), false);
  assert.equal(validateEmail(''), false);

  const invalid = validateInquiryForm({ name: 'A', email: 'bad', message: 'hi', requireMessage: true });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateInquiryForm({
    name: 'Elena Rostova',
    email: 'elena@studio.co',
    message: 'Interested in a private sunset tour of Casa Oliva Terrace.',
    requireMessage: true,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
