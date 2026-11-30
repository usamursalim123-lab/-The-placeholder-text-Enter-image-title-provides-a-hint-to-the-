'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Printer,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  Video,
  XCircle,
} from 'lucide-react';
import type {
  AgentProfile,
  BookingIntentType,
  BookingOrder,
  BookingPaymentMethod,
  BookingVisitMode,
  Property,
} from '@/lib/types';
import {
  buildBookingCommsMockup,
  calculateTokenAmountUsd,
  validateSimulatedPayment,
} from '@/lib/bookingFlow';
import { formatArea, formatPropertyPrice, formatUsdPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';

interface BookingCheckoutViewProps {
  properties: Property[];
  agents: AgentProfile[];
}

const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '2:00 PM',
  '4:00 PM',
  '5:30 PM (Sunset)',
];

const NET_BANKS = [
  'Chase Private Client',
  'HSBC Premier',
  'Barclays Wealth',
  'RBC Royal Bank',
  'Commonwealth Bank Private',
  'Deutsche Bank Private',
];

const STEP_LABELS = [
  { num: 1, label: 'Residence' },
  { num: 2, label: 'Schedule' },
  { num: 3, label: 'Details' },
  { num: 4, label: 'Review' },
  { num: 5, label: 'Payment' },
] as const;

export default function BookingCheckoutView({
  properties,
  agents,
}: BookingCheckoutViewProps) {
  const searchParams = useSearchParams();
  const {
    market,
    currency,
    areaUnit,
    branding,
    userProfile,
    signedInUser,
    bookings,
    createBooking,
    rescheduleBooking,
    cancelBooking,
    addToast,
  } = usePortalStore();

  const paramPropId = searchParams.get('property');
  const paramIntent = searchParams.get('intent');

  const initialProperty =
    properties.find((p) => p.id === paramPropId) ?? properties[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(() =>
    paramPropId && properties.some((p) => p.id === paramPropId) ? 2 : 1
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    initialProperty?.id ?? ''
  );
  const [propertySearch, setPropertySearch] = useState('');

  const [intent, setIntent] = useState<BookingIntentType>(() =>
    paramIntent === 'token' ? 'token' : 'visit'
  );
  const [visitMode, setVisitMode] = useState<BookingVisitMode>('in-person');
  const [visitDate, setVisitDate] = useState('2026-12-08');
  const [visitTimeSlot, setVisitTimeSlot] = useState('11:30 AM');

  // Guest details
  const [guestName, setGuestName] = useState(
    userProfile?.name ?? signedInUser ?? ''
  );
  const [guestEmail, setGuestEmail] = useState(userProfile?.email ?? '');
  const [guestPhone, setGuestPhone] = useState(userProfile?.phone ?? '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // Payment UI state
  const [paymentMethod, setPaymentMethod] =
    useState<BookingPaymentMethod>('card');
  const [cardName, setCardName] = useState(
    userProfile?.name ?? signedInUser ?? 'Alexandra Sterling'
  );
  const [cardNumber, setCardNumber] = useState('4532 8910 2234 9018');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('482');
  const [upiId, setUpiId] = useState('alexandra@okprivate');
  const [bankName, setBankName] = useState(NET_BANKS[0]);

  const [formError, setFormError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Confirmation & post-booking state
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(
    null
  );
  const [commsTab, setCommsTab] = useState<'email' | 'sms'>('email');
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [reschedDate, setReschedDate] = useState('2026-12-12');
  const [reschedSlot, setReschedSlot] = useState('4:00 PM');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(
    'Schedule conflict — will rebook next week'
  );

  const selectedProperty = useMemo(
    () =>
      properties.find((p) => p.id === selectedPropertyId) ?? properties[0],
    [properties, selectedPropertyId]
  );

  const assignedAgent = useMemo(() => {
    if (!selectedProperty) return agents[0];
    return (
      agents.find((a) => a.id === selectedProperty.agentId) ?? agents[0]
    );
  }, [agents, selectedProperty]);

  const filteredProperties = useMemo(() => {
    const q = propertySearch.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [properties, propertySearch]);

  const tokenAmountUsd = useMemo(() => {
    if (!selectedProperty || intent !== 'token') return 0;
    return calculateTokenAmountUsd(selectedProperty.price, selectedProperty.mode);
  }, [selectedProperty, intent]);

  const confirmedBooking: BookingOrder | null = useMemo(() => {
    if (!confirmedBookingId) return null;
    return bookings.find((b) => b.id === confirmedBookingId) ?? null;
  }, [bookings, confirmedBookingId]);

  const commsMockup = useMemo(() => {
    if (!confirmedBooking) return null;
    return buildBookingCommsMockup(confirmedBooking, branding.agencyName);
  }, [confirmedBooking, branding.agencyName]);

  const handleNextFromStep = (current: 1 | 2 | 3 | 4) => {
    setFormError('');
    if (current === 1) {
      if (!selectedProperty) {
        setFormError('Select a residence to continue.');
        return;
      }
      setStep(2);
      return;
    }
    if (current === 2) {
      if (!visitDate || !visitTimeSlot) {
        setFormError('Please select a preferred date and time slot.');
        return;
      }
      setStep(3);
      return;
    }
    if (current === 3) {
      if (guestName.trim().length < 2) {
        setFormError('Please enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
        setFormError('Please enter a valid email address.');
        return;
      }
      if (guestPhone.trim().length < 6) {
        setFormError('Please enter a valid phone number.');
        return;
      }
      if (!termsAccepted) {
        setFormError('Please accept the booking terms and escrow disclosure.');
        return;
      }
      setStep(4);
      return;
    }
    if (current === 4) {
      if (intent === 'visit') {
        handleCompleteBooking('none', 'No payment required (Complimentary Visit)');
      } else {
        setStep(5);
      }
    }
  };

  const handleCompleteBooking = (
    overrideMethod?: BookingPaymentMethod,
    overrideSummary?: string
  ) => {
    if (!selectedProperty) return;
    setFormError('');

    const effectiveMethod: BookingPaymentMethod =
      overrideMethod ?? (intent === 'token' ? paymentMethod : 'none');

    let summaryLabel = overrideSummary ?? 'Complimentary Private Viewing';

    if (intent === 'token') {
      const check = validateSimulatedPayment({
        method: effectiveMethod,
        cardNumber,
        cardExpiry,
        cardCvv,
        upiId,
        bankName,
      });
      if (!check.ok) {
        setFormError(check.error ?? 'Payment validation failed.');
        return;
      }
      summaryLabel = check.summaryLabel ?? summaryLabel;
    }

    setIsProcessing(true);
    window.setTimeout(() => {
      const paymentReference =
        intent === 'token'
          ? `PAY-${effectiveMethod.toUpperCase()}-${Math.floor(
              100000 + Math.random() * 900000
            )}`
          : 'COMPLIMENTARY-VISIT';

      const created = createBooking({
        propertyId: selectedProperty.id,
        propertyTitle: selectedProperty.title,
        propertyCity: selectedProperty.city,
        propertyImage: selectedProperty.image,
        propertyPriceUsd: selectedProperty.price,
        marketId: selectedProperty.marketDetails.marketId,
        intent,
        visitMode,
        visitDate,
        visitTimeSlot,
        tokenAmountUsd,
        paymentMethod: effectiveMethod,
        paymentReference,
        paymentSummaryLabel: summaryLabel,
        guestName: guestName.trim() || 'Private Client',
        guestEmail: guestEmail.trim() || 'client@domain.com',
        guestPhone: guestPhone.trim() || market.phonePlaceholder,
        specialRequests: specialRequests.trim() || undefined,
        advisorName: assignedAgent?.name ?? 'Senior Portfolio Advisor',
        status: intent === 'token' ? 'Token Paid' : 'Confirmed',
      });

      setConfirmedBookingId(created.id);
      setIsProcessing(false);
      setStep(6);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 650);
  };

  const handleRescheduleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmedBooking) return;
    rescheduleBooking(confirmedBooking.id, reschedDate, reschedSlot);
    setRescheduleOpen(false);
  };

  const handleCancelConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmedBooking) return;
    cancelBooking(confirmedBooking.id, cancelReason);
    setCancelOpen(false);
  };

  if (properties.length === 0) {
    return (
      <div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B]">
        <Navbar />
        <main className="max-w-[960px] mx-auto px-5 pt-28 pb-20 text-center">
          <div className="card-surface rounded-2xl p-10 space-y-4">
            <Building2 className="w-10 h-10 mx-auto text-[#C8643C]" />
            <h1 className="font-display text-3xl text-[#0B2B2B] dark:text-[#FFFDF8]">
              No Residences Available for Booking
            </h1>
            <p className="text-sm text-[#6B6B6B] dark:text-[#9DB4A0]">
              Explore our active portfolio to select a property for private
              viewing or priority token reservation.
            </p>
            <Link
              href="/buy"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-sm font-semibold"
            >
              Browse Portfolio
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[#1B1B1B] dark:text-[#FFFDF8]">
      <Navbar />

      <main className="max-w-[1260px] mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-20">
        {/* Top Breadcrumb & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link
              href={selectedProperty ? `/properties/${selectedProperty.id}` : '/buy'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {selectedProperty
                  ? `Back to ${selectedProperty.title}`
                  : 'Back to Portfolio'}
              </span>
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
              {step === 6
                ? 'Reservation Confirmed'
                : 'Private Viewing & Priority Token Checkout'}
            </h1>
            <p className="text-sm text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
              {step === 6
                ? 'Your booking confirmation, timeline, and client notifications are ready below.'
                : `Reserve a private viewing or lock a 72-hour refundable priority token through ${branding.agencyName}.`}
            </p>
          </div>

          <Link
            href="/dashboard?tab=bookings"
            className="h-10 px-4 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 bg-[#FFFDF8] dark:bg-[#123C3A] text-xs font-semibold inline-flex items-center gap-2 hover:border-[#C8643C]"
          >
            <Calendar className="w-3.5 h-3.5 text-[#C8643C] dark:text-[#E8A34F]" />
            <span>My Bookings ({bookings.length})</span>
          </Link>
        </div>

        {/* Stepper Bar (Steps 1–5) */}
        {step < 6 && (
          <nav
            aria-label="Booking progress"
            className="mb-8 card-surface rounded-2xl p-4 sm:p-5"
          >
            <ol className="grid grid-cols-5 gap-2 sm:gap-4">
              {STEP_LABELS.map((s) => {
                const isDone = step > s.num;
                const isCurrent = step === s.num;
                const isSkippedPayment = s.num === 5 && intent === 'visit';
                return (
                  <li key={s.num} className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={s.num > step || isSkippedPayment}
                      onClick={() => {
                        if (s.num < step) setStep(s.num as 1 | 2 | 3 | 4 | 5);
                      }}
                      className={`w-8 h-8 rounded-xl text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                        isDone
                          ? 'bg-[#0B2B2B] text-[#E8A34F] dark:bg-[#E8A34F] dark:text-[#0B2B2B] cursor-pointer'
                          : isCurrent
                            ? 'bg-gradient-copper-amber text-[#FFFDF8]'
                            : 'bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[#6B6B6B] dark:text-[#9DB4A0]'
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : s.num}
                    </button>
                    <div className="min-w-0 hidden sm:block">
                      <p
                        className={`text-xs font-semibold truncate ${
                          isCurrent
                            ? 'text-[#0B2B2B] dark:text-[#FFFDF8]'
                            : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                        }`}
                      >
                        {s.label}
                      </p>
                      <p className="text-[10px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                        {isSkippedPayment ? 'Optional' : `Step ${s.num}`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* STEP 6: CONFIRMATION PAGE */}
        {step === 6 && confirmedBooking ? (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              {/* Confirmation Banner */}
              <div className="card-surface rounded-2xl p-6 sm:p-8 border-l-4 border-l-[#C8643C]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#0B2B2B] text-[#E8A34F] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C8643C] dark:text-[#E8A34F]">
                        {confirmedBooking.intent === 'token'
                          ? 'Priority Token Escrow Confirmed'
                          : 'Private Residence Visit Confirmed'}
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-0.5">
                        Booking ID: {confirmedBooking.bookingCode}
                      </h2>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                        Status:{' '}
                        <strong className="text-[#0B2B2B] dark:text-[#FFFDF8]">
                          {confirmedBooking.status}
                        </strong>{' '}
                        · Reference: {confirmedBooking.paymentReference}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                      addToast({
                        title: 'Print dialogue opened',
                        description: `Receipt for ${confirmedBooking.bookingCode} prepared.`,
                        variant: 'info',
                      });
                    }}
                    className="h-10 px-4 rounded-xl border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 text-xs font-semibold inline-flex items-center gap-2 hover:border-[#C8643C] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Receipt</span>
                  </button>
                </div>

                {/* Key Summary Grid */}
                <dl className="mt-6 pt-6 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 grid sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/60">
                    <dt className="text-[#6B6B6B] dark:text-[#9DB4A0]">Residence</dt>
                    <dd className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                      {confirmedBooking.propertyTitle}
                    </dd>
                    <dd className="text-[#6B6B6B] dark:text-[#9DB4A0] text-[11px]">
                      {confirmedBooking.propertyCity}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/60">
                    <dt className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Scheduled Window
                    </dt>
                    <dd className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                      {confirmedBooking.visitDate} · {confirmedBooking.visitTimeSlot}
                    </dd>
                    <dd className="text-[#6B6B6B] dark:text-[#9DB4A0] text-[11px]">
                      {confirmedBooking.visitMode === 'video'
                        ? 'Live 4K Video Walkthrough'
                        : 'In-Person Private Tour'}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/60">
                    <dt className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Payment &amp; Advisor
                    </dt>
                    <dd className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                      {confirmedBooking.tokenAmountUsd > 0
                        ? formatUsdPrice(
                            confirmedBooking.tokenAmountUsd,
                            currency,
                            { locale: market.locale }
                          )
                        : 'Complimentary'}
                    </dd>
                    <dd className="text-[#6B6B6B] dark:text-[#9DB4A0] text-[11px]">
                      {confirmedBooking.advisorName}
                    </dd>
                  </div>
                </dl>

                {/* Reschedule / Cancel Inline Actions */}
                {confirmedBooking.status !== 'Cancelled' && (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleOpen((prev) => !prev);
                        setCancelOpen(false);
                      }}
                      className="h-10 px-4 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#F3EBDD] dark:text-[#0B2B2B] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reschedule Visit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCancelOpen((prev) => !prev);
                        setRescheduleOpen(false);
                      }}
                      className="h-10 px-4 rounded-xl border border-[#C8643C]/40 text-[#C8643C] dark:text-[#E8A34F] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-[#C8643C]/10"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Booking</span>
                    </button>
                    <Link
                      href="/dashboard?tab=bookings"
                      className="h-10 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2"
                    >
                      <span>Open Client Dashboard</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                {rescheduleOpen && (
                  <form
                    onSubmit={handleRescheduleConfirm}
                    className="mt-5 p-4 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 grid sm:grid-cols-3 gap-3 items-end"
                  >
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        New Date
                      </label>
                      <input
                        type="date"
                        value={reschedDate}
                        onChange={(e) => setReschedDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        New Time Slot
                      </label>
                      <select
                        value={reschedSlot}
                        onChange={(e) => setReschedSlot(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 text-xs"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="h-10 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                    >
                      Confirm New Slot
                    </button>
                  </form>
                )}

                {cancelOpen && (
                  <form
                    onSubmit={handleCancelConfirm}
                    className="mt-5 p-4 rounded-xl bg-[#C8643C]/10 border border-[#C8643C]/30 space-y-3"
                  >
                    <label className="block text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Reason for cancellation (refundable token holds are returned
                      automatically)
                    </label>
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FFFDF8] dark:bg-[#0B2B2B] border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/20 text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="h-9 px-4 rounded-xl bg-[#C8643C] text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                      >
                        Confirm Cancellation
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelOpen(false)}
                        className="h-9 px-3 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Keep Booking
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Email & SMS Notification Mockup */}
              {commsMockup && (
                <div className="card-surface rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8643C] dark:text-[#E8A34F]">
                        Instant Dispatch Preview
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        Confirmation Email &amp; SMS Mockup
                      </h3>
                    </div>
                    <div className="inline-flex p-1 rounded-xl bg-[#F3EBDD] dark:bg-[#0B2B2B]">
                      <button
                        type="button"
                        onClick={() => setCommsTab('email')}
                        className={`px-3.5 h-8 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          commsTab === 'email'
                            ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                            : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                        }`}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email Confirmation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCommsTab('sms')}
                        className={`px-3.5 h-8 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          commsTab === 'sms'
                            ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                            : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>SMS Alert</span>
                      </button>
                    </div>
                  </div>

                  {commsTab === 'email' ? (
                    <div className="rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 bg-[#F3EBDD]/45 dark:bg-[#0B2B2B]/65 p-5 space-y-3 text-xs">
                      <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                        <div>
                          <p>
                            <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                              From:
                            </span>{' '}
                            concierge@{branding.agencyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com
                          </p>
                          <p>
                            <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                              To:
                            </span>{' '}
                            {confirmedBooking.guestEmail}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-[#0B2B2B] text-[#E8A34F] text-[11px] font-semibold h-fit">
                          Delivered · Simulated
                        </span>
                      </div>
                      <p className="font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8]">
                        {commsMockup.emailSubject}
                      </p>
                      <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#1B1B1B]/85 dark:text-[#F3EBDD]/85">
                        {commsMockup.emailBody}
                      </pre>
                    </div>
                  ) : (
                    <div className="max-w-md mx-auto rounded-2xl bg-[#0B2B2B] text-[#FFFDF8] p-5 space-y-3 border border-[#F3EBDD]/15">
                      <div className="flex items-center justify-between text-[11px] text-[#9DB4A0]">
                        <span className="inline-flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-[#E8A34F]" />
                          <span>SMS · {confirmedBooking.guestPhone}</span>
                        </span>
                        <span>Just now</span>
                      </div>
                      <div className="rounded-xl bg-[#123C3A] p-4 text-xs leading-relaxed text-[#FFFDF8]">
                        {commsMockup.smsText}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Live Booking Timeline */}
            <aside className="lg:col-span-4 card-surface rounded-2xl p-6 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8643C] dark:text-[#E8A34F]">
                  Live Audit Trail
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-0.5">
                  Booking Timeline
                </h3>
              </div>

              <ol className="space-y-4 relative before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#0B2B2B]/15 dark:before:bg-[#F3EBDD]/18">
                {confirmedBooking.timeline.map((ev) => (
                  <li key={ev.id} className="relative pl-8">
                    <span
                      className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center text-[#FFFDF8] ${
                        ev.status === 'cancelled'
                          ? 'bg-[#C8643C]'
                          : ev.status === 'current'
                            ? 'bg-[#E8A34F] text-[#0B2B2B]'
                            : 'bg-[#0B2B2B] dark:bg-[#9DB4A0] dark:text-[#0B2B2B]'
                      }`}
                    >
                      {ev.status === 'cancelled' ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <p className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5 leading-relaxed">
                      {ev.description}
                    </p>
                    <p className="text-[10px] text-[#6B6B6B] dark:text-[#9DB4A0] mt-1 tabular-nums">
                      {new Date(ev.timestamp).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        ) : (
          /* STEPS 1–5 CHECKOUT WORKSPACE */
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 card-surface rounded-2xl p-6 sm:p-8 space-y-6">
              {/* STEP 1: Select Property */}
              {step === 1 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        1. Select a Residence
                      </h2>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5">
                        Choose which property you wish to tour or reserve with a
                        priority token.
                      </p>
                    </div>
                    <input
                      type="search"
                      value={propertySearch}
                      onChange={(e) => setPropertySearch(e.target.value)}
                      placeholder="Filter by title or city..."
                      className="h-10 px-3.5 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs w-full sm:w-64"
                    />
                  </div>

                  {filteredProperties.length === 0 ? (
                    <div className="p-8 text-center rounded-xl bg-[#F3EBDD]/45 dark:bg-[#0B2B2B]/45 text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      No properties match &ldquo;{propertySearch}&rdquo;. Clear the
                      search box to view all residences.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4 max-h-[520px] overflow-y-auto pr-1">
                      {filteredProperties.map((prop) => {
                        const active = prop.id === selectedPropertyId;
                        return (
                          <button
                            key={prop.id}
                            type="button"
                            onClick={() => setSelectedPropertyId(prop.id)}
                            className={`text-left rounded-2xl overflow-hidden border transition-all cursor-pointer ${
                              active
                                ? 'border-[#C8643C] ring-2 ring-[#C8643C]/25 bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/70'
                                : 'border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14 hover:border-[#C8643C]/60'
                            }`}
                          >
                            <div className="relative h-32 bg-[#123C3A]">
                              <Image
                                src={prop.image}
                                alt={prop.title}
                                fill
                                sizes="(max-width: 768px) 100vw, 340px"
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/75 via-transparent to-transparent" />
                              <span className="absolute bottom-2.5 left-3 font-display text-base font-semibold text-[#FFFDF8]">
                                {formatPropertyPrice(
                                  prop.price,
                                  prop.mode,
                                  currency,
                                  market,
                                  { compact: prop.price >= 1_000_000 }
                                )}
                              </span>
                              {active && (
                                <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#C8643C] text-[#FFFDF8] flex items-center justify-center">
                                  <Check className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="p-3.5">
                              <p className="font-display text-base font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] truncate">
                                {prop.title}
                              </p>
                              <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 text-[#C8643C]" />
                                <span>
                                  {prop.neighborhood}, {prop.city}
                                </span>
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: Intent & Visit Date / Time Slot */}
              {step === 2 && selectedProperty && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      2. Choose Booking Type &amp; Visit Schedule
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5">
                      Book a complimentary viewing or secure a 72-hour priority
                      token reservation with refundable escrow.
                    </p>
                  </div>

                  {/* Intent Cards */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setIntent('visit')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        intent === 'visit'
                          ? 'border-[#C8643C] bg-[#C8643C]/8 ring-2 ring-[#C8643C]/20'
                          : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8643C] dark:text-[#E8A34F]">
                          Complimentary
                        </span>
                        <Calendar className="w-4 h-4 text-[#C8643C]" />
                      </div>
                      <p className="font-display text-lg font-semibold mt-1.5">
                        Private Residence Visit
                      </p>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                        Dedicated in-person or 4K video walkthrough with{' '}
                        {assignedAgent?.name}. No upfront deposit required.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIntent('token')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        intent === 'token'
                          ? 'border-[#C8643C] bg-[#C8643C]/8 ring-2 ring-[#C8643C]/20'
                          : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8643C] dark:text-[#E8A34F]">
                          72-Hour Hold · Refundable
                        </span>
                        <Sparkles className="w-4 h-4 text-[#E8A34F]" />
                      </div>
                      <p className="font-display text-lg font-semibold mt-1.5">
                        Priority Token Reservation
                      </p>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                        Pause competing offers with a{' '}
                        <strong className="text-[#0B2B2B] dark:text-[#FFFDF8]">
                          {formatUsdPrice(
                            calculateTokenAmountUsd(
                              selectedProperty.price,
                              selectedProperty.mode
                            ),
                            currency,
                            { locale: market.locale }
                          )}
                        </strong>{' '}
                        refundable escrow token plus private inspection.
                      </p>
                    </button>
                  </div>

                  {/* Tour Mode */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setVisitMode('in-person')}
                      className={`h-11 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                        visitMode === 'in-person'
                          ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                          : 'border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>In-Person Private Tour</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitMode('video')}
                      className={`h-11 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                        visitMode === 'video'
                          ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                          : 'border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18'
                      }`}
                    >
                      <Video className="w-4 h-4" />
                      <span>Live 4K Video Tour</span>
                    </button>
                  </div>

                  {/* Date & Time Slot */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-semibold mb-1.5"
                      >
                        Preferred Date
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1.5">
                        Available Time Slots
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setVisitTimeSlot(slot)}
                            className={`px-3 h-9 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                              visitTimeSlot === slot
                                ? 'bg-gradient-copper-amber text-[#FFFDF8] border-transparent'
                                : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 hover:border-[#C8643C]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Client Details */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      3. Guest &amp; Contact Details
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5">
                      Used for private access clearance, booking confirmation,
                      and advisor coordination.
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bk-name"
                        className="block text-xs font-semibold mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="bk-name"
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Alexandra Sterling"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bk-email"
                        className="block text-xs font-semibold mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="bk-email"
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="alexandra@domain.com"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="bk-phone"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      Mobile Phone (for SMS confirmation) *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder={market.phonePlaceholder}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bk-notes"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      Special Requests or Financing Notes (Optional)
                    </label>
                    <textarea
                      id="bk-notes"
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Parking arrival details, architectural plans to review, mortgage pre-approval status..."
                      className="w-full p-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#6B6B6B] dark:text-[#9DB4A0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#C8643C] shrink-0"
                    />
                    <span>
                      I confirm the details above and accept the{' '}
                      {branding.agencyName} Private Viewing &amp; Refundable
                      Escrow Hold terms.
                    </span>
                  </label>
                </div>
              )}

              {/* STEP 4: Review Summary */}
              {step === 4 && selectedProperty && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      4. Review Booking Summary
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5">
                      Confirm every detail before{' '}
                      {intent === 'token'
                        ? 'proceeding to simulated payment.'
                        : 'confirming your complimentary viewing.'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14 p-5 space-y-4 text-xs">
                    <div className="flex items-center justify-between border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 pb-3">
                      <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Booking Type
                      </span>
                      <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        {intent === 'token'
                          ? 'Priority Token Reservation (72h Hold)'
                          : 'Complimentary Private Viewing'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 pb-3">
                      <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Residence
                      </span>
                      <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        {selectedProperty.title} ({selectedProperty.city})
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 pb-3">
                      <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Appointment Window
                      </span>
                      <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                        {visitDate} · {visitTimeSlot} (
                        {visitMode === 'video' ? 'Live Video' : 'In-Person'})
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 pb-3">
                      <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Client Contact
                      </span>
                      <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] text-right">
                        {guestName} · {guestEmail} · {guestPhone}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Due Today
                      </span>
                      <span className="font-display text-xl font-semibold text-[#C8643C] dark:text-[#E8A34F]">
                        {tokenAmountUsd > 0
                          ? formatUsdPrice(tokenAmountUsd, currency, {
                              locale: market.locale,
                            })
                          : 'Complimentary ($0)'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Simulated Payment UI (Card / UPI / Net Banking) */}
              {step === 5 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      5. Secure Escrow Payment (Simulated)
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] mt-0.5">
                      100% refundable priority token hold. No live funds are
                      charged in this demonstration environment.
                    </p>
                  </div>

                  {/* Method Tabs */}
                  <div className="grid grid-cols-3 gap-3">
                    {(
                      [
                        { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                        { id: 'upi', label: 'UPI Instant', icon: Smartphone },
                        { id: 'netbanking', label: 'Net Banking', icon: Landmark },
                      ] as const
                    ).map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(m.id);
                            setFormError('');
                          }}
                          className={`p-3.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 cursor-pointer transition-colors ${
                            paymentMethod === m.id
                              ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                              : 'border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="pay-card-name"
                          className="block text-xs font-semibold mb-1.5"
                        >
                          Cardholder Name
                        </label>
                        <input
                          id="pay-card-name"
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="pay-card-num"
                          className="block text-xs font-semibold mb-1.5"
                        >
                          Card Number
                        </label>
                        <input
                          id="pay-card-num"
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 8910 2234 9018"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="pay-card-exp"
                            className="block text-xs font-semibold mb-1.5"
                          >
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="pay-card-exp"
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="08/29"
                            className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pay-card-cvv"
                            className="block text-xs font-semibold mb-1.5"
                          >
                            CVV
                          </label>
                          <input
                            id="pay-card-cvv"
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div className="space-y-3">
                      <label
                        htmlFor="pay-upi-id"
                        className="block text-xs font-semibold"
                      >
                        Verified UPI Virtual Payment Address (VPA)
                      </label>
                      <input
                        id="pay-upi-id"
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okaxis"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                      <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                        A simulated collect request is approved immediately upon
                        clicking Pay &amp; Confirm below.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'netbanking' && (
                    <div className="space-y-3">
                      <label
                        htmlFor="pay-bank-select"
                        className="block text-xs font-semibold"
                      >
                        Select Private Banking Institution
                      </label>
                      <select
                        id="pay-bank-select"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      >
                        {NET_BANKS.map((bank) => (
                          <option key={bank} value={bank}>
                            {bank}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-[#0B2B2B]/6 dark:bg-[#0B2B2B]/70 flex items-center gap-2.5 text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    <ShieldCheck className="w-4 h-4 text-[#C8643C] shrink-0" />
                    <span>
                      Protected by 256-bit simulated escrow vault · Instant
                      cancellation refund guarantee.
                    </span>
                  </div>
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="p-3 rounded-xl bg-[#C8643C]/12 border border-[#C8643C]/35 text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F]"
                >
                  {formError}
                </p>
              )}

              {/* Navigation Footer Buttons */}
              <div className="pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-center justify-between gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                    className="h-11 px-5 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span />
                )}

                {step < 5 ? (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleNextFromStep(step as 1 | 2 | 3 | 4)}
                    className="h-11 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Confirming...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {step === 4 && intent === 'visit'
                            ? 'Confirm Private Visit'
                            : 'Continue'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleCompleteBooking()}
                    className="h-11 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing Escrow Token...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          Pay{' '}
                          {formatUsdPrice(tokenAmountUsd, currency, {
                            locale: market.locale,
                          })}{' '}
                          &amp; Confirm
                        </span>
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Sticky Order Summary Sidebar */}
            {selectedProperty && (
              <aside className="lg:col-span-4 lg:sticky lg:top-24 card-surface rounded-2xl overflow-hidden">
                <div className="relative h-44 bg-[#123C3A]">
                  <Image
                    src={selectedProperty.image}
                    alt={selectedProperty.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 400px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-[#FFFDF8]">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E8A34F] font-semibold">
                      {selectedProperty.category} · {selectedProperty.city}
                    </p>
                    <p className="font-display text-xl font-semibold">
                      {selectedProperty.title}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Listed Price
                    </span>
                    <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {formatPropertyPrice(
                        selectedProperty.price,
                        selectedProperty.mode,
                        currency,
                        market
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Interior Area
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatArea(
                        selectedProperty.sqft,
                        areaUnit,
                        market.locale
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Appointment
                    </span>
                    <span className="font-semibold text-right">
                      {visitDate} · {visitTimeSlot}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Dedicated Advisor
                    </span>
                    <span className="font-semibold">
                      {assignedAgent?.name}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 flex items-baseline justify-between">
                    <span className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Total Due Now
                    </span>
                    <span className="font-display text-2xl font-semibold text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
                      {intent === 'token'
                        ? formatUsdPrice(tokenAmountUsd, currency, {
                            locale: market.locale,
                          })
                        : '$0'}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C8643C] shrink-0" />
                    <span>
                      Free rescheduling &amp; cancellation directly from your
                      Client Dashboard.
                    </span>
                  </p>
                </div>
              </aside>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
