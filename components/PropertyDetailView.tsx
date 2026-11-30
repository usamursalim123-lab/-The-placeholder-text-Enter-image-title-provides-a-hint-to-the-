'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Film,
  Gavel,
  Heart,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  Ruler,
  Scale,
  Share2,
  ShieldCheck,
  Sofa,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import type { AgentProfile, OpenHouseSlot, Property } from '@/lib/types';
import { calculateDefaultPropertyEmi } from '@/lib/mortgage';
import {
  formatArea,
  formatPropertyPrice,
  formatUsdPrice,
} from '@/lib/currency';
import { validateInquiryForm } from '@/lib/propertyFilter';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';
import VirtualTour360 from './VirtualTour360';
import PropertyLocationSection from './PropertyLocationSection';
import EmiSuite from './EmiSuite';

interface PropertyDetailViewProps {
  property: Property;
  agent: AgentProfile;
  similarProperties: Property[];
}

export default function PropertyDetailView({
  property,
  agent,
  similarProperties,
}: PropertyDetailViewProps) {
  const {
    market,
    currency,
    areaUnit,
    branding,
    savedIds,
    toggleSave,
    compareIds,
    toggleCompare,
    signedInUser,
    addViewingBooking,
    openChatWidget,
  } = usePortalStore();

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  // Interactive Video Tour chapter player state
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(18);

  // Sticky Book a Viewing / Open House RSVP form state
  const [bookingType, setBookingType] = useState<'private-viewing' | 'open-house'>(
    'private-viewing'
  );
  const [visitMode, setVisitMode] = useState<'in-person' | 'video'>('in-person');
  const [visitDate, setVisitDate] = useState('2026-11-28');
  const [visitTime, setVisitTime] = useState('11:00 AM');
  const [selectedOpenHouseSlot, setSelectedOpenHouseSlot] =
    useState<OpenHouseSlot | null>(property.marketDetails?.openHouses?.[0] ?? null);
  const [enqName, setEnqName] = useState(signedInUser ?? '');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqNotes, setEnqNotes] = useState('');
  const [enqConsent, setEnqConsent] = useState(false);
  const [enqError, setEnqError] = useState('');
  const [enqSubmitted, setEnqSubmitted] = useState(false);

  const isSaved = savedIds.has(property.id);
  const isCompared = compareIds.includes(property.id);
  const defaultMonthly =
    property.mode === 'buy'
      ? calculateDefaultPropertyEmi(
          property.price,
          20,
          market.mortgage.defaultRate,
          market.mortgage.defaultTenureYears
        )
      : null;

  const md = property.marketDetails;
  const openHouses = md?.openHouses ?? [];

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) =>
          i === null ? null : (i + 1) % property.gallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null
            ? null
            : (i - 1 + property.gallery.length) % property.gallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, property.gallery.length]);

  // Video tour progress timer when playing
  useEffect(() => {
    if (!videoPlaying) return;
    const id = window.setInterval(() => {
      setVideoProgress((p) => {
        if (p >= 100) {
          setActiveChapterIdx(
            (idx) => (idx + 1) % property.videoTour.chapters.length
          );
          return 0;
        }
        return p + 2;
      });
    }, 350);
    return () => window.clearInterval(id);
  }, [videoPlaying, property.videoTour.chapters.length]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard failure
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2600);
  };

  const handleSelectOpenHouse = (slot: OpenHouseSlot) => {
    setSelectedOpenHouseSlot(slot);
    setBookingType('open-house');
    setEnqSubmitted(false);
    const formEl = document.getElementById('viewing-booking-desk');
    formEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryForm({
      name: enqName,
      email: enqEmail,
    });
    if (!validation.valid) {
      setEnqError(
        Object.values(validation.errors)[0] ??
          'Please complete the required fields.'
      );
      return;
    }
    if (enqPhone.trim().length > 0 && enqPhone.trim().length < 7) {
      setEnqError('Please enter a valid phone number.');
      return;
    }
    if (!enqConsent) {
      setEnqError(
        'Please accept the privacy and contact consent checkbox to submit your request.'
      );
      return;
    }

    const slotLabel =
      bookingType === 'open-house' && selectedOpenHouseSlot
        ? `${market.terminology.openHouse}: ${selectedOpenHouseSlot.date} (${selectedOpenHouseSlot.startTime}–${selectedOpenHouseSlot.endTime})`
        : `${visitMode === 'in-person' ? 'In-Person' : 'Live Video'} · ${visitDate} at ${visitTime}`;

    addViewingBooking({
      propertyId: property.id,
      propertyTitle: property.title,
      marketId: property.marketDetails?.marketId ?? market.id,
      bookingType,
      slotLabel,
      name: enqName.trim(),
      email: enqEmail.trim(),
      phone: enqPhone.trim() || market.phonePlaceholder,
      notes: enqNotes.trim() || undefined,
      consentAccepted: true,
    });

    setEnqError('');
    setEnqSubmitted(true);
  };

  const activeChapter =
    property.videoTour.chapters[activeChapterIdx] ??
    property.videoTour.chapters[0];

  // Build market-specific facts dynamically for US / CA / UK / AU / EU
  const marketFacts: Array<{ label: string; value: string }> = [];
  if (md?.mlsNumber) marketFacts.push({ label: 'MLS Number', value: md.mlsNumber });
  if (md?.hoaOrCondoFeeMonthlyUsd) {
    marketFacts.push({
      label:
        md.marketId === 'CA' ? 'Condo Fees' : market.terminology.hoaLabel,
      value: `${formatUsdPrice(md.hoaOrCondoFeeMonthlyUsd, currency, {
        locale: market.locale,
      })}/mo`,
    });
  }
  if (md?.strataFeeQuarterlyUsd) {
    marketFacts.push({
      label: 'Strata Levies',
      value: `${formatUsdPrice(md.strataFeeQuarterlyUsd, currency, {
        locale: market.locale,
      })}/qtr`,
    });
  }
  if (md?.lotSizeSqft) {
    marketFacts.push({
      label: md.marketId === 'AU' ? 'Land Size' : 'Lot Size',
      value: formatArea(md.lotSizeSqft, areaUnit, market.locale),
    });
  }
  if (md?.schoolDistrict) {
    marketFacts.push({ label: 'School District', value: md.schoolDistrict });
  }
  if (md?.landTransferNote) {
    marketFacts.push({ label: 'Land Transfer Info', value: md.landTransferNote });
  }
  if (md?.tenure) {
    marketFacts.push({ label: 'Tenure', value: md.tenure });
  }
  if (md?.epcRating) {
    marketFacts.push({ label: 'EPC Rating', value: `Band ${md.epcRating}` });
  }
  if (md?.councilTaxBand) {
    marketFacts.push({
      label: 'Council Tax Band',
      value: `Band ${md.councilTaxBand}`,
    });
  }
  if (md?.chainFree) {
    marketFacts.push({ label: 'Chain Status', value: 'Chain-Free' });
  }
  if (md?.newBuild) {
    marketFacts.push({ label: 'Build Classification', value: 'New Build' });
  }
  if (md?.sharedOwnership) {
    marketFacts.push({ label: 'Ownership Scheme', value: 'Shared Ownership Eligible' });
  }
  if (md?.auctionDate) {
    marketFacts.push({ label: 'Auction Date', value: md.auctionDate });
  }
  if (md?.isSold) {
    marketFacts.push({
      label: 'Sold Record',
      value: `${
        md.soldPriceUsd
          ? formatUsdPrice(md.soldPriceUsd, currency, {
              compact: true,
              locale: market.locale,
            })
          : 'Undisclosed'
      }${md.soldDate ? ` (${md.soldDate})` : ''}`,
    });
  }
  if (md?.energyLabel) {
    marketFacts.push({ label: 'EU Energy Label', value: `Class ${md.energyLabel}` });
  }
  if (md?.cadastralRef) {
    marketFacts.push({ label: 'Cadastral Reference', value: md.cadastralRef });
  }
  if (md?.agentFeePercent !== undefined) {
    marketFacts.push({
      label: 'Buyer Agency Fee',
      value: `${md.agentFeePercent.toFixed(2)}% + VAT`,
    });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          {/* Breadcrumb + Top Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
            <Link
              href={property.mode === 'rent' ? '/rent' : '/buy'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] hover:text-[#0B2B2B] dark:hover:text-[#FFFDF8]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                Back to {property.mode === 'rent' ? 'Rentals' : 'Buy Listings'}
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="h-9 px-3.5 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 bg-[#FFFDF8] dark:bg-[#123C3A] text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
              >
                {shareCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C8643C]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleSave(property.id)}
                aria-pressed={isSaved}
                className={`h-9 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isSaved
                    ? 'bg-[#C8643C] text-[#FFFDF8] border-[#C8643C]'
                    : 'bg-[#FFFDF8] dark:bg-[#123C3A] text-[#0B2B2B] dark:text-[#FFFDF8] border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 hover:border-[#C8643C]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Wishlisted' : 'Wishlist'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(property.id)}
                aria-pressed={isCompared}
                className={`h-9 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isCompared
                    ? 'bg-[#E8A34F] text-[#0B2B2B] border-[#E8A34F]'
                    : 'bg-[#FFFDF8] dark:bg-[#123C3A] text-[#0B2B2B] dark:text-[#FFFDF8] border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 hover:border-[#C8643C]'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{isCompared ? 'In Compare' : 'Compare'}</span>
              </button>
            </div>
          </div>

          {/* Photo Gallery Grid with Lightbox */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[440px] bg-[#123C3A] overflow-hidden group cursor-pointer text-left"
            >
              <Image
                src={property.gallery[0].url}
                alt={property.gallery[0].caption}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-500 group-hover:scale-103"
              />
              <span className="absolute bottom-4 left-4 px-3 py-1.5 rounded-xl bg-[#0B2B2B]/80 backdrop-blur-md text-[#FFFDF8] text-xs font-medium inline-flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-[#E8A34F]" />
                <span>Open Lightbox ({property.gallery.length} photos)</span>
              </span>
            </button>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {property.gallery.slice(1, 5).map((photo, idx) => (
                <button
                  key={photo.url}
                  type="button"
                  onClick={() => setLightboxIndex(idx + 1)}
                  className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[214px] bg-[#123C3A] overflow-hidden group cursor-pointer"
                >
                  <Image
                    src={photo.url}
                    alt={photo.caption}
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {idx === 3 && property.gallery.length > 5 && (
                    <div className="absolute inset-0 bg-[#0B2B2B]/55 flex items-center justify-center text-[#FFFDF8] font-semibold text-sm">
                      +{property.gallery.length - 5} More
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Main 2-Column Detail Layout */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Content Column */}
            <div className="lg:col-span-8 space-y-10">
              {/* Title, Price & Mortgage Summary */}
              <div className="pb-8 border-b border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#6B6B6B] dark:text-[#9DB4A0]">
                  <span className="font-semibold text-[#C8643C] dark:text-[#E8A34F] uppercase tracking-[0.16em]">
                    {md?.isSold
                      ? 'Sold Result'
                      : property.mode === 'buy'
                        ? 'For Sale'
                        : 'For Lease'}{' '}
                    · {property.category}
                  </span>
                  <span>·</span>
                  <span>{property.possessionStatus}</span>
                  {property.verified && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        <BadgeCheck className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
                        {branding.agencyName} Verified
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                      {property.title}
                    </h1>
                    <p className="mt-2 text-sm text-[#6B6B6B] dark:text-[#A9BBB4]">
                      {property.address} · Designed by {property.architect}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {formatPropertyPrice(
                        property.price,
                        property.mode,
                        currency,
                        market
                      )}
                    </p>
                    {defaultMonthly !== null && (
                      <a
                        href="#mortgage-suite"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline tabular-nums"
                      >
                        <span>
                          Est. monthly payment from{' '}
                          {formatUsdPrice(defaultMonthly, currency, {
                            compact: true,
                            locale: market.locale,
                          })}
                          /mo
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Key Facts Grid */}
                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-[#C8643C]" /> Bedrooms
                    </dt>
                    <dd className="mt-1 font-semibold text-base text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {property.bedrooms > 0 ? property.bedrooms : 'N/A'}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <Bath className="w-3.5 h-3.5 text-[#C8643C]" /> Bathrooms
                    </dt>
                    <dd className="mt-1 font-semibold text-base text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {property.bathrooms > 0 ? property.bathrooms : 'N/A'}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <Ruler className="w-3.5 h-3.5 text-[#C8643C]" /> Area
                    </dt>
                    <dd className="mt-1 font-semibold text-base text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {formatArea(property.sqft, areaUnit, market.locale)}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-[#C8643C]" /> Parking
                    </dt>
                    <dd className="mt-1 font-semibold text-base text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {property.parking > 0 ? `${property.parking} Bays` : 'On-Site'}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <Sofa className="w-3.5 h-3.5 text-[#C8643C]" /> Furnishing
                    </dt>
                    <dd className="mt-1 font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8]">
                      {property.furnishing}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C8643C]" /> Year Built
                    </dt>
                    <dd className="mt-1 font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {property.yearBuilt}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#C8643C]" /> Listed By
                    </dt>
                    <dd className="mt-1 font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8]">
                      {property.postedBy}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                    <dt className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Price / {areaUnit === 'sqm' ? 'm²' : 'Sq Ft'}
                    </dt>
                    <dd className="mt-1 font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {formatUsdPrice(
                        areaUnit === 'sqm'
                          ? property.price / Math.max(1, property.sqft * 0.092903)
                          : property.price / Math.max(1, property.sqft),
                        currency,
                        { locale: market.locale }
                      )}
                    </dd>
                  </div>
                </dl>

                {/* Market-Specific Property Data (US/CA/UK/AU/EU) */}
                {marketFacts.length > 0 && (
                  <div className="mt-5 p-4 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8643C] dark:text-[#E8A34F] flex items-center gap-1.5 mb-3">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Regional Regulatory &amp; Property Disclosures</span>
                    </p>
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-xs">
                      {marketFacts.map((fact) => (
                        <div key={fact.label}>
                          <dt className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                            {fact.label}
                          </dt>
                          <dd className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-0.5">
                            {fact.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* Open House / Open Home Scheduler */}
                {openHouses.length > 0 && (
                  <div className="mt-5 p-4 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8A34F] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Upcoming {market.terminology.openHouse} Times</span>
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {openHouses.map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => handleSelectOpenHouse(slot)}
                            className="px-3 py-1.5 rounded-lg bg-[#FFFDF8]/12 hover:bg-[#C8643C] text-xs font-medium transition-colors cursor-pointer text-left"
                          >
                            <span className="font-semibold">{slot.date}</span> ·{' '}
                            {slot.startTime}–{slot.endTime}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectOpenHouse(openHouses[0])}
                      className="h-10 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      RSVP {market.terminology.openHouse}
                    </button>
                  </div>
                )}

                {md?.auctionDate && !md.isSold && (
                  <div className="mt-4 p-3.5 rounded-xl border border-[#C8643C]/35 bg-[#C8643C]/8 flex items-center justify-between gap-3 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      <Gavel className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
                      <span>Scheduled Public Auction: {md.auctionDate}</span>
                    </span>
                    <a
                      href="#viewing-booking-desk"
                      className="font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline"
                    >
                      Register to Bid →
                    </a>
                  </div>
                )}
              </div>

              {/* Description & Architectural Highlights */}
              <section className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Architectural Overview
                </h2>
                <p className="text-base text-[#1B1B1B]/85 dark:text-[#F3EBDD]/85 leading-relaxed">
                  {property.description}
                </p>
                <ul className="grid sm:grid-cols-3 gap-3 pt-2">
                  {property.highlights.map((item) => (
                    <li
                      key={item}
                      className="p-4 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 text-xs text-[#1B1B1B] dark:text-[#F3EBDD] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] mb-2" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Amenities */}
              <section className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  Amenities &amp; Systems
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 text-sm font-medium text-[#0B2B2B] dark:text-[#FFFDF8]"
                    >
                      <Check className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F] shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* 360° Virtual Tour */}
              <VirtualTour360
                rooms={property.virtualTourRooms}
                propertyTitle={property.title}
              />

              {/* Floor Plan Section */}
              <section className="card-surface rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
                      Spatial Blueprint
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                      Floor Plan &amp; Dimensions
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFloorPlanOpen(true)}
                    className="h-9 px-3.5 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Inspect Full Blueprint</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <button
                    type="button"
                    onClick={() => setFloorPlanOpen(true)}
                    className="md:col-span-7 relative aspect-[4/3] rounded-xl overflow-hidden border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 bg-[#F3EBDD] cursor-pointer"
                  >
                    <Image
                      src={property.floorPlanImage}
                      alt={`${property.title} architectural floor plan`}
                      fill
                      sizes="(max-width: 768px) 100vw, 500px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </button>

                  <div className="md:col-span-5 space-y-2.5">
                    {property.floorPlanSpecs.map((spec) => (
                      <div
                        key={spec.name}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                            {spec.name}
                          </p>
                          <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                            {spec.level}
                          </p>
                        </div>
                        <span className="font-semibold text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
                          {spec.dimensions}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Video Tour Section */}
              <section className="card-surface rounded-2xl overflow-hidden">
                <div className="p-6 pb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
                      Narrated Architectural Film · {property.videoTour.duration}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                      Private Video Tour
                    </h2>
                  </div>
                  <span className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] inline-flex items-center gap-1.5">
                    <Film className="w-4 h-4 text-[#C8643C]" />
                    <span>{property.videoTour.narrator}</span>
                  </span>
                </div>

                <div className="px-6 pb-6 space-y-4">
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#0B2B2B]">
                    <Image
                      src={activeChapter.thumbnail}
                      alt={activeChapter.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 820px"
                      referrerPolicy="no-referrer"
                      className={`object-cover transition-transform duration-700 ${
                        videoPlaying ? 'scale-105' : 'scale-100'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/85 via-[#0B2B2B]/20 to-transparent" />

                    <button
                      type="button"
                      onClick={() => setVideoPlaying((p) => !p)}
                      aria-label={videoPlaying ? 'Pause video tour' : 'Play video tour'}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#C8643C]/92 hover:bg-[#C8643C] text-[#FFFDF8] flex items-center justify-center shadow-2xl cursor-pointer transition-transform hover:scale-105"
                    >
                      {videoPlaying ? (
                        <Pause className="w-7 h-7" />
                      ) : (
                        <Play className="w-7 h-7 ml-1" />
                      )}
                    </button>

                    <div className="absolute bottom-4 inset-x-4 space-y-2.5 text-[#FFFDF8]">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#E8A34F]">
                            {activeChapter.title}
                          </p>
                          <p className="text-xs text-[#F3EBDD]/85 mt-0.5">
                            {activeChapter.summary}
                          </p>
                        </div>
                        <span className="text-xs font-mono shrink-0">
                          {activeChapter.duration}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#FFFDF8]/25 overflow-hidden">
                        <div
                          className="h-full bg-[#E8A34F] transition-all duration-300"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    {property.videoTour.chapters.map((ch, idx) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setActiveChapterIdx(idx);
                          setVideoProgress(10);
                          setVideoPlaying(true);
                        }}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          idx === activeChapterIdx
                            ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]'
                            : 'bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/50 border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14 hover:border-[#C8643C]'
                        }`}
                      >
                        <p className="text-xs font-semibold">{ch.title}</p>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            idx === activeChapterIdx
                              ? 'text-[#9DB4A0]'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          Duration {ch.duration}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Location Section (Google Maps + Places API Nearby + Street View) */}
              <PropertyLocationSection property={property} />

              {/* Full Embedded International Mortgage Suite */}
              {property.mode === 'buy' && (
                <div id="mortgage-suite">
                  <EmiSuite
                    initialPropertyPriceUsd={property.price}
                    initialHoaMonthlyUsd={
                      property.marketDetails?.hoaOrCondoFeeMonthlyUsd ?? 0
                    }
                    propertyId={property.id}
                    propertyTitle={property.title}
                    compactHeader
                  />
                </div>
              )}
            </div>

            {/* Right Sticky Sidebar: Agent Card + Book a Viewing / Open House RSVP */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div
                id="viewing-booking-desk"
                className="card-surface rounded-2xl overflow-hidden"
              >
                <div className="bg-[#0B2B2B] text-[#FFFDF8] px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8A34F] font-semibold">
                    {market.flag} {market.terminology.agentLabel} Desk
                  </p>
                  <h2 className="font-display text-2xl font-medium mt-1">
                    {market.terminology.bookViewingCta}
                  </h2>
                </div>

                {enqSubmitted ? (
                  <div className="p-6 space-y-4">
                    <div className="p-4 rounded-xl bg-[#9DB4A0]/18 border border-[#9DB4A0]/35 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#0B2B2B] dark:text-[#9DB4A0] shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                          {bookingType === 'open-house'
                            ? `${market.terminology.openHouse} RSVP Confirmed`
                            : 'Viewing Request Confirmed'}
                        </p>
                        <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] mt-1">
                          {agent.name} has logged your request in our brokerage calendar and will confirm by email shortly.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnqSubmitted(false)}
                      className="w-full h-10 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold cursor-pointer"
                    >
                      Schedule Another Slot
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="p-6 space-y-4">
                    {/* Private Viewing vs Open House Toggle */}
                    {openHouses.length > 0 && (
                      <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                        <button
                          type="button"
                          onClick={() => setBookingType('private-viewing')}
                          className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                            bookingType === 'private-viewing'
                              ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          {market.terminology.bookViewing}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookingType('open-house')}
                          className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                            bookingType === 'open-house'
                              ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          {market.terminology.openHouse}
                        </button>
                      </div>
                    )}

                    {bookingType === 'open-house' && openHouses.length > 0 ? (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0]">
                          Select {market.terminology.openHouse} Session
                        </p>
                        {openHouses.map((slot) => {
                          const active = selectedOpenHouseSlot?.id === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setSelectedOpenHouseSlot(slot)}
                              className={`w-full p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]'
                                  : 'bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/60 border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16'
                              }`}
                            >
                              <p className="font-semibold">
                                {slot.date} · {slot.startTime}–{slot.endTime}
                              </p>
                              <p className="opacity-80 mt-0.5">Host: {slot.host}</p>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                          <button
                            type="button"
                            onClick={() => setVisitMode('in-person')}
                            className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                              visitMode === 'in-person'
                                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                                : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                            }`}
                          >
                            In-Person
                          </button>
                          <button
                            type="button"
                            onClick={() => setVisitMode('video')}
                            className={`h-9 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
                              visitMode === 'video'
                                ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                                : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                            }`}
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Live Video</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="visit-date"
                              className="block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                            >
                              Preferred Date
                            </label>
                            <input
                              id="visit-date"
                              type="date"
                              value={visitDate}
                              onChange={(e) => setVisitDate(e.target.value)}
                              className="w-full h-10 px-2.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs text-[#1B1B1B] dark:text-[#FFFDF8]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="visit-time"
                              className="block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                            >
                              Time Slot
                            </label>
                            <select
                              id="visit-time"
                              value={visitTime}
                              onChange={(e) => setVisitTime(e.target.value)}
                              className="w-full h-10 px-2.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs text-[#1B1B1B] dark:text-[#FFFDF8]"
                            >
                              <option value="10:00 AM">10:00 AM</option>
                              <option value="11:00 AM">11:00 AM</option>
                              <option value="2:30 PM">2:30 PM</option>
                              <option value="5:00 PM (Sunset)">5:00 PM (Sunset)</option>
                            </select>
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label
                        htmlFor="enq-name"
                        className="block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Full Name
                      </label>
                      <input
                        id="enq-name"
                        type="text"
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enq-email"
                        className="block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id="enq-email"
                        type="email"
                        value={enqEmail}
                        onChange={(e) => setEnqEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enq-phone"
                        className="block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Phone Number
                      </label>
                      <input
                        id="enq-phone"
                        type="tel"
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        placeholder={market.phonePlaceholder}
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enq-notes"
                        className="block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Notes (Optional)
                      </label>
                      <textarea
                        id="enq-notes"
                        rows={2}
                        value={enqNotes}
                        onChange={(e) => setEnqNotes(e.target.value)}
                        placeholder="Financing questions, architectural dossier request..."
                        className="w-full p-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs text-[#1B1B1B] dark:text-[#FFFDF8]"
                      />
                    </div>

                    {/* Mandatory Compliance Consent Checkbox */}
                    <label className="flex items-start gap-2.5 text-[11px] text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enqConsent}
                        onChange={(e) => {
                          setEnqConsent(e.target.checked);
                          if (enqError) setEnqError('');
                        }}
                        className="mt-0.5 w-4 h-4 accent-[#C8643C] shrink-0 cursor-pointer"
                      />
                      <span>
                        I consent to {branding.legalEntityName} contacting me regarding this enquiry in accordance with the{' '}
                        <Link
                          href="/legal/privacy"
                          className="underline text-[#0B2B2B] dark:text-[#E8A34F]"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    {enqError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-[#C8643C] dark:text-[#E8A34F]"
                      >
                        {enqError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold shadow-sm cursor-pointer hover:opacity-95"
                    >
                      {bookingType === 'open-house'
                        ? `Confirm ${market.terminology.openHouse} RSVP`
                        : market.terminology.bookViewingCta}
                    </button>

                    <Link
                      href={`/book?property=${property.id}&intent=token`}
                      className="w-full h-10 rounded-xl bg-[#0B2B2B] dark:bg-[#F3EBDD] text-[#FFFDF8] dark:text-[#0B2B2B] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#E8A34F] dark:text-[#C8643C]" />
                      <span>Reserve with Token / Full Checkout</span>
                    </Link>

                    <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C8643C] shrink-0" />
                      <span>GDPR / CCPA compliant · Zero third-party lead resale</span>
                    </p>
                  </form>
                )}
              </div>

              {/* Senior Agent Card */}
              <div className="card-surface rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  {agent.image ? (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#123C3A]">
                      <Image
                        src={agent.image}
                        alt={agent.name}
                        fill
                        sizes="56px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#0B2B2B] text-[#E8A34F] font-display text-xl font-semibold flex items-center justify-center shrink-0">
                      {agent.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] truncate">
                      {agent.name}
                    </p>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] line-clamp-2">
                      {agent.title}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] leading-relaxed">
                  {agent.bio}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 text-xs">
                  <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    {agent.volumeSold} Advisory Volume
                  </span>
                  <span className="text-[#C8643C] dark:text-[#E8A34F] font-medium">
                    {agent.experienceYears} yrs exp
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openChatWidget({
                      agentId: agent.id,
                      propertyId: property.id,
                      propertyTitle: property.title,
                    })
                  }
                  className="w-full h-10 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/22 text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] hover:border-[#C8643C] hover:text-[#C8643C] dark:hover:text-[#E8A34F] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat with {agent.name.split(' ')[0]}</span>
                </button>
              </div>
            </aside>
          </div>

          {/* Similar Properties */}
          {similarProperties.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14">
              <div className="flex items-end justify-between gap-4 mb-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
                    Curated Recommendations
                  </p>
                  <h2 className="font-display text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                    Similar Residences
                  </h2>
                </div>
                <Link
                  href={property.mode === 'rent' ? '/rent' : '/buy'}
                  className="text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline inline-flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {similarProperties.map((sim) => (
                  <Link
                    key={sim.id}
                    href={`/properties/${sim.id}`}
                    className="group card-surface rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="relative aspect-[4/3] bg-[#123C3A] overflow-hidden">
                      <Image
                        src={sim.image}
                        alt={sim.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 400px"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/70 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-[#FFFDF8]">
                        <span className="text-xs truncate">{sim.city}</span>
                        <span className="font-display text-lg font-semibold tabular-nums">
                          {formatPropertyPrice(sim.price, sim.mode, currency, market, {
                            compact: sim.price >= 1_000_000,
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg font-medium text-[#0B2B2B] dark:text-[#FFFDF8] group-hover:text-[#C8643C] dark:group-hover:text-[#E8A34F] transition-colors">
                        {sim.title}
                      </h3>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                        {sim.category} · {formatArea(sim.sqft, areaUnit, market.locale)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Gallery Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property gallery lightbox"
          className="fixed inset-0 z-[90] bg-[#0B2B2B]/96 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery lightbox"
            className="absolute top-5 right-5 w-11 h-11 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 text-[#FFFDF8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative w-full max-w-5xl aspect-[16/10] rounded-2xl overflow-hidden bg-[#123C3A]">
            <Image
              src={property.gallery[lightboxIndex].url}
              alt={property.gallery[lightboxIndex].caption}
              fill
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>

          <div className="mt-4 w-full max-w-5xl flex items-center justify-between gap-4 text-[#FFFDF8]">
            <div>
              <p className="text-sm font-medium">
                {property.gallery[lightboxIndex].caption}
              </p>
              <p className="text-xs text-[#9DB4A0] tabular-nums">
                Photo {lightboxIndex + 1} of {property.gallery.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + property.gallery.length) %
                      property.gallery.length
                  )
                }
                aria-label="Previous photo"
                className="w-10 h-10 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % property.gallery.length)
                }
                aria-label="Next photo"
                className="w-10 h-10 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floor Plan Lightbox */}
      {floorPlanOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Architectural floor plan"
          className="fixed inset-0 z-[90] bg-[#0B2B2B]/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setFloorPlanOpen(false)}
            aria-label="Close floor plan"
            className="absolute top-5 right-5 w-11 h-11 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 text-[#FFFDF8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="relative w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden bg-[#F3EBDD]">
            <Image
              src={property.floorPlanImage}
              alt={`${property.title} full floor plan`}
              fill
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-contain"
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
