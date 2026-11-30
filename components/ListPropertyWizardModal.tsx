'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Upload,
  X,
} from 'lucide-react';
import { validateListPropertyStep } from '@/lib/bookingFlow';
import type {
  FurnishingStatus,
  ListingMode,
  PossessionStatus,
  PropertyCategory,
} from '@/lib/types';
import { usePortalStore } from './PortalStoreProvider';

const AMENITY_CHOICES = [
  'Infinity Pool',
  'Private Elevator',
  '24/7 Concierge',
  'Home Automation',
  'Wine Cellar',
  'EV Charging',
  'Ocean / Skyline View',
  'Thermal Spa',
];

export default function ListPropertyWizardModal() {
  const {
    branding,
    listPropertyModalOpen,
    closeListPropertyModal,
    userProfile,
    addUserListing,
    addToast,
  } = usePortalStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Form fields
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<ListingMode>('buy');
  const [category, setCategory] = useState<PropertyCategory>('Villa');
  const [city, setCity] = useState('Malibu');
  const [neighborhood, setNeighborhood] = useState('Point Dume');
  const [address, setAddress] = useState('');
  const [priceUsd, setPriceUsd] = useState(4850000);
  const [bedrooms, setBedrooms] = useState(4);
  const [bathrooms, setBathrooms] = useState(4);
  const [sqft, setSqft] = useState(3800);
  const [furnishing, setFurnishing] = useState<FurnishingStatus>('Furnished');
  const [possessionStatus, setPossessionStatus] =
    useState<PossessionStatus>('Ready to Move');
  const [amenities, setAmenities] = useState<string[]>([
    'Infinity Pool',
    'Home Automation',
  ]);
  const [description, setDescription] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>(['/images/prop-villa.jpg']);
  const [ownerName, setOwnerName] = useState(userProfile?.name ?? 'Claire Thornton');
  const [ownerEmail, setOwnerEmail] = useState(
    userProfile?.email ?? 'claire@privateoffice.io'
  );
  const [ownerPhone, setOwnerPhone] = useState(
    userProfile?.phone ?? '+1 (310) 555-0194'
  );
  const [consentAccepted, setConsentAccepted] = useState(true);

  if (!listPropertyModalOpen) return null;

  const stepData = {
    title,
    mode,
    category,
    city,
    neighborhood,
    priceUsd,
    bedrooms,
    bathrooms,
    sqft,
    description,
    ownerName,
    ownerEmail,
    ownerPhone,
    consentAccepted,
  };

  const handleNext = () => {
    setError('');
    const check = validateListPropertyStep(step, stepData);
    if (!check.ok) {
      setError(check.error || 'Please complete all required fields.');
      return;
    }
    if (step < 4) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrls((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(f);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const check = validateListPropertyStep(4, stepData);
    if (!check.ok) {
      setError(check.error || 'Please review contact & consent details.');
      return;
    }
    const created = addUserListing({
      title: title.trim(),
      mode,
      category,
      city: city.trim(),
      neighborhood: neighborhood.trim(),
      address: address.trim() || `${neighborhood}, ${city}`,
      priceUsd,
      bedrooms,
      bathrooms,
      sqft,
      furnishing,
      possessionStatus,
      amenities,
      description: description.trim(),
      photoUrls,
      ownerName: ownerName.trim(),
      ownerEmail: ownerEmail.trim(),
      ownerPhone: ownerPhone.trim(),
    });
    setSubmittedTitle(created.title);
    addToast({
      title: 'Listing submitted for verification',
      description: `${created.title} is now visible in your Dashboard.`,
      variant: 'success',
    });
  };

  const handleResetAndClose = () => {
    setSubmittedTitle(null);
    setStep(1);
    setError('');
    closeListPropertyModal();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="List Your Property multi-step wizard"
      className="fixed inset-0 z-[95] bg-[#0B2B2B]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 shadow-2xl">
        <div className="px-6 py-5 bg-[#0B2B2B] text-[#FFFDF8] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E8A34F] inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              {branding.agencyName} Private Representation
            </p>
            <h2 className="font-display text-2xl font-medium mt-0.5">
              List Your Property · Step {step} of 4
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close list property modal"
            className="w-9 h-9 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper Bar */}
        {!submittedTitle && (
          <div className="grid grid-cols-4 gap-1 px-6 pt-4 text-[11px] font-semibold">
            {(['1. Basics', '2. Specs', '3. Media', '4. Verify'] as const).map(
              (label, i) => {
                const idx = i + 1;
                const active = step >= idx;
                return (
                  <div
                    key={label}
                    className={`py-1.5 px-2 rounded-lg text-center ${
                      active
                        ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                        : 'bg-[#F3EBDD] dark:bg-[#0B2B2B]/60 text-[#6B6B6B] dark:text-[#9DB4A0]'
                    }`}
                  >
                    {label}
                  </div>
                );
              }
            )}
          </div>
        )}

        <div className="p-6">
          {submittedTitle ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#9DB4A0]/25 text-[#0B2B2B] dark:text-[#9DB4A0] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                Submission Received
              </h3>
              <p className="text-sm text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md mx-auto">
                <strong>{submittedTitle}</strong> has been added to your Client Portal under verification. Our senior valuation advisor will reach out within 24 hours.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href="/dashboard?tab=listings"
                  onClick={handleResetAndClose}
                  className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center"
                >
                  View in My Listed Properties
                </Link>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="h-10 px-5 rounded-xl border border-[#0B2B2B]/16 text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {step === 1 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">
                      Residence Title *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Pacific Bluff Glass Residence"
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Listing Purpose</label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value as ListingMode)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    >
                      <option value="buy">For Sale</option>
                      <option value="rent">For Lease / Rent</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Property Type</label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as PropertyCategory)
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    >
                      {(['Villa', 'Penthouse', 'Apartment', 'House', 'Commercial', 'Plot'] as const).map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">City *</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Neighborhood *</label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Street Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Optional private street address"
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">
                      Asking Price (USD) *
                    </label>
                    <input
                      type="number"
                      min={1000}
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(Number(e.target.value) || 0)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Interior Area (sq ft) *
                    </label>
                    <input
                      type="number"
                      min={200}
                      value={sqft}
                      onChange={(e) => setSqft(Number(e.target.value) || 0)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Bedrooms</label>
                    <input
                      type="number"
                      min={0}
                      value={bedrooms}
                      onChange={(e) => setBedrooms(Number(e.target.value) || 0)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Bathrooms</label>
                    <input
                      type="number"
                      min={1}
                      value={bathrooms}
                      onChange={(e) => setBathrooms(Number(e.target.value) || 1)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Furnishing</label>
                    <select
                      value={furnishing}
                      onChange={(e) =>
                        setFurnishing(e.target.value as FurnishingStatus)
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    >
                      <option value="Furnished">Furnished</option>
                      <option value="Semi-Furnished">Semi-Furnished</option>
                      <option value="Unfurnished">Unfurnished</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Possession</label>
                    <select
                      value={possessionStatus}
                      onChange={(e) =>
                        setPossessionStatus(e.target.value as PossessionStatus)
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    >
                      <option value="Ready to Move">Ready to Move</option>
                      <option value="Under Construction">Under Construction</option>
                      <option value="New Launch">New Launch</option>
                    </select>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        Property Photography ({photoUrls.length} attached)
                      </p>
                      <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Upload high-resolution exterior, living, or architectural photos.
                      </p>
                    </div>
                    <label className="h-9 px-3.5 rounded-xl bg-[#0B2B2B] dark:bg-[#C8643C] text-[#FFFDF8] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photos</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div>
                    <p className="font-semibold mb-2">Key Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {AMENITY_CHOICES.map((am) => {
                        const checked = amenities.includes(am);
                        return (
                          <button
                            key={am}
                            type="button"
                            onClick={() =>
                              setAmenities((prev) =>
                                checked
                                  ? prev.filter((x) => x !== am)
                                  : [...prev, am]
                              )
                            }
                            className={`px-3 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                              checked
                                ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                                : 'border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18'
                            }`}
                          >
                            {am}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">
                      Architectural Highlights &amp; Description *
                    </label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe architectural materials, views, natural light, and renovations..."
                      className="w-full p-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-semibold mb-1">Owner / Representative Name *</label>
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Email *</label>
                      <input
                        type="email"
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Phone *</label>
                      <input
                        type="tel"
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 space-y-1">
                    <p className="font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Review Summary: {title}
                    </p>
                    <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      {category} ({mode.toUpperCase()}) · {neighborhood}, {city} ·{' '}
                      {bedrooms} bd / {bathrooms} ba · {sqft.toLocaleString()} sq ft
                    </p>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#C8643C]"
                    />
                    <span className="text-[11px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                      I confirm ownership or authorized representation and permit {branding.legalEntityName} to verify this listing prior to publication.
                    </span>
                  </label>
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-semibold text-[#C8643C]">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                    className="h-10 px-4 rounded-xl border border-[#0B2B2B]/16 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="h-10 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] font-semibold cursor-pointer"
                  >
                    Submit Property Listing
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
