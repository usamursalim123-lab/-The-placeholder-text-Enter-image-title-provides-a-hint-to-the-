'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Building2,
  Calculator,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Heart,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  XCircle,
} from 'lucide-react';
import type { AlertFrequency, Property, UserDocument } from '@/lib/types';
import { formatArea, formatPropertyPrice, formatUsdPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';

type DashboardTab =
  | 'bookings'
  | 'visits'
  | 'wishlist'
  | 'searches'
  | 'enquiries'
  | 'documents'
  | 'notifications'
  | 'listings'
  | 'settings';

const VALID_TABS: DashboardTab[] = [
  'bookings',
  'visits',
  'wishlist',
  'searches',
  'enquiries',
  'documents',
  'notifications',
  'listings',
  'settings',
];

const RESCHEDULE_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '2:00 PM',
  '4:00 PM',
  '5:30 PM (Sunset)',
];

interface UserDashboardViewProps {
  properties: Property[];
}

export default function UserDashboardView({ properties }: UserDashboardViewProps) {
  const searchParams = useSearchParams();
  const {
    market,
    currency,
    areaUnit,
    branding,
    signedInUser,
    userProfile,
    updateUserProfile,
    signOut,
    openAuthModal,
    openListPropertyModal,
    openChatWidget,
    savedIds,
    toggleSave,
    savedSearches,
    deleteSavedSearch,
    updateSavedSearchAlert,
    savedCalculations,
    deleteSavedCalculation,
    bookings,
    rescheduleBooking,
    cancelBooking,
    viewingBookings,
    rescheduleViewingBooking,
    cancelViewingBooking,
    loanEnquiries,
    chatThreads,
    documents,
    addDocument,
    deleteDocument,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    userListings,
    updateUserListingStatus,
    deleteUserListing,
    addToast,
  } = usePortalStore();

  const [activeTab, setActiveTab] = useState<DashboardTab>(() => {
    const t = searchParams.get('tab') as DashboardTab | null;
    return t && VALID_TABS.includes(t) ? t : 'bookings';
  });

  // Booking reschedule / cancel UI state
  const [rescheduleTargetId, setRescheduleTargetId] = useState<string | null>(null);
  const [reschedDate, setReschedDate] = useState('2026-12-14');
  const [reschedSlot, setReschedSlot] = useState('2:00 PM');
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('Plans changed');

  // Visit reschedule UI state
  const [visitReschedId, setVisitReschedId] = useState<string | null>(null);
  const [visitNewSlot, setVisitNewSlot] = useState('2026-12-15 · 11:00 AM');

  // Document upload form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] =
    useState<UserDocument['category']>('KYC / Proof of Funds');
  const [docFileName, setDocFileName] = useState('');

  // Profile form state (synced lazily from userProfile)
  const [profileName, setProfileName] = useState(
    userProfile?.name ?? signedInUser ?? 'Alexandra Sterling'
  );
  const [profileEmail, setProfileEmail] = useState(
    userProfile?.email ?? 'alexandra.sterling@privateclient.com'
  );
  const [profilePhone, setProfilePhone] = useState(
    userProfile?.phone ?? market.phonePlaceholder
  );
  const [profileCity, setProfileCity] = useState(
    userProfile?.city ?? market.defaultCity
  );
  const [profileBio, setProfileBio] = useState(
    userProfile?.bio ?? 'Architectural buyer focusing on coastal and penthouse assets.'
  );
  const [emailAlerts, setEmailAlerts] = useState(
    userProfile?.notifications.emailAlerts ?? true
  );
  const [smsUpdates, setSmsUpdates] = useState(
    userProfile?.notifications.smsUpdates ?? true
  );
  const [priceDropAlerts, setPriceDropAlerts] = useState(
    userProfile?.notifications.priceDropAlerts ?? true
  );
  const [marketingBriefs, setMarketingBriefs] = useState(
    userProfile?.notifications.marketingBriefs ?? false
  );

  const wishlistedProperties = useMemo(
    () => properties.filter((p) => savedIds.has(p.id)),
    [properties, savedIds]
  );

  const navItems: {
    id: DashboardTab;
    label: string;
    icon: React.ElementType;
    count?: number;
  }[] = [
    { id: 'bookings', label: 'My Bookings', icon: CalendarCheck, count: bookings.length },
    { id: 'visits', label: 'Visit Schedule', icon: Calendar, count: viewingBookings.length },
    { id: 'wishlist', label: 'Wishlist & Plans', icon: Heart, count: wishlistedProperties.length },
    { id: 'searches', label: 'Saved Searches', icon: Search, count: savedSearches.length },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare, count: chatThreads.length + loanEnquiries.length },
    { id: 'documents', label: 'Documents', icon: FileText, count: documents.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotificationCount },
    { id: 'listings', label: 'My Properties', icon: Building2, count: userListings.length },
    { id: 'settings', label: 'Profile & Settings', icon: Settings },
  ];

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const title = docTitle.trim() || 'Client Verification Document';
    const fileName =
      docFileName.trim() ||
      `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
    addDocument({
      title,
      category: docCategory,
      fileName,
      fileSizeLabel: '1.4 MB',
      status: 'Pending Review',
    });
    setDocTitle('');
    setDocFileName('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: profileName.trim() || 'Private Client',
      email: profileEmail.trim(),
      phone: profilePhone.trim(),
      city: profileCity.trim(),
      bio: profileBio.trim(),
      notifications: {
        emailAlerts,
        smsUpdates,
        priceDropAlerts,
        marketingBriefs,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[#1B1B1B] dark:text-[#FFFDF8]">
      <Navbar />

      <main className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-20">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F]">
              {branding.agencyName} Private Client Workspace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
              {signedInUser ? `Welcome back, ${signedInUser}` : 'Client Dashboard'}
            </h1>
            <p className="text-sm text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
              Track bookings, private viewings, saved searches, advisor
              enquiries, documents, and owner listings in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/book"
              className="h-10 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2 shadow-sm"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>New Booking</span>
            </Link>
            <button
              type="button"
              onClick={openListPropertyModal}
              className="h-10 px-4 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#F3EBDD] dark:text-[#0B2B2B] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>List Your Property</span>
            </button>
            {!signedInUser && (
              <button
                type="button"
                onClick={openAuthModal}
                className="h-10 px-4 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Layout: Sidebar + Active Workspace */}
        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 card-surface rounded-2xl p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full h-11 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                      : 'text-[#1B1B1B]/80 dark:text-[#F3EBDD]/85 hover:bg-[#F3EBDD]/70 dark:hover:bg-[#0B2B2B]/60'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] tabular-nums ${
                        active
                          ? 'bg-[#FFFDF8]/18 text-[#FFFDF8]'
                          : item.id === 'notifications'
                            ? 'bg-[#C8643C] text-[#FFFDF8]'
                            : 'bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[#6B6B6B] dark:text-[#9DB4A0]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Content Panel */}
          <section className="lg:col-span-9 space-y-6">
            {/* TAB 1: MY BOOKINGS */}
            {activeTab === 'bookings' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      My Bookings &amp; Token Holds
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Reschedule, cancel, or inspect the complete audit timeline
                      for each booking.
                    </p>
                  </div>
                  <Link
                    href="/book"
                    className="h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Book Another Visit</span>
                  </Link>
                </div>

                {bookings.length === 0 ? (
                  <div className="card-surface rounded-2xl p-10 text-center space-y-3">
                    <CalendarCheck className="w-9 h-9 mx-auto text-[#C8643C]" />
                    <p className="font-display text-xl font-semibold">
                      No active bookings yet
                    </p>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Schedule a private viewing or reserve a residence with a
                      refundable priority token.
                    </p>
                    <Link
                      href="/book"
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold"
                    >
                      Start Checkout
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {bookings.map((bk) => (
                      <article
                        key={bk.id}
                        className="card-surface rounded-2xl p-5 sm:p-6 space-y-5"
                      >
                        <div className="flex flex-col sm:flex-row gap-4 justify-between">
                          <div className="flex gap-4 min-w-0">
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#123C3A]">
                              <Image
                                src={bk.propertyImage}
                                alt={bk.propertyTitle}
                                fill
                                sizes="96px"
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8643C] dark:text-[#E8A34F]">
                                  {bk.bookingCode}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                    bk.status === 'Cancelled'
                                      ? 'bg-[#C8643C]/15 text-[#C8643C]'
                                      : 'bg-[#0B2B2B] text-[#E8A34F] dark:bg-[#F3EBDD] dark:text-[#0B2B2B]'
                                  }`}
                                >
                                  {bk.status}
                                </span>
                              </div>
                              <Link
                                href={`/properties/${bk.propertyId}`}
                                className="font-display text-xl font-semibold hover:text-[#C8643C] dark:hover:text-[#E8A34F] block truncate"
                              >
                                {bk.propertyTitle}
                              </Link>
                              <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                                {bk.visitDate} · {bk.visitTimeSlot} ·{' '}
                                {bk.visitMode === 'video'
                                  ? 'Live Video Tour'
                                  : 'In-Person'}{' '}
                                · Advisor: {bk.advisorName}
                              </p>
                              <p className="text-xs font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                                {bk.tokenAmountUsd > 0
                                  ? `Token Paid: ${formatUsdPrice(
                                      bk.tokenAmountUsd,
                                      currency,
                                      { locale: market.locale }
                                    )} (${bk.paymentSummaryLabel})`
                                  : bk.paymentSummaryLabel}
                              </p>
                            </div>
                          </div>

                          {bk.status !== 'Cancelled' && (
                            <div className="flex sm:flex-col gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTargetId(
                                    rescheduleTargetId === bk.id ? null : bk.id
                                  );
                                  setCancelTargetId(null);
                                }}
                                className="h-9 px-3.5 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#F3EBDD] dark:text-[#0B2B2B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Reschedule</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelTargetId(
                                    cancelTargetId === bk.id ? null : bk.id
                                  );
                                  setRescheduleTargetId(null);
                                }}
                                className="h-9 px-3.5 rounded-xl border border-[#C8643C]/40 text-[#C8643C] dark:text-[#E8A34F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Inline Reschedule Form */}
                        {rescheduleTargetId === bk.id && (
                          <div className="p-4 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 grid sm:grid-cols-3 gap-3 items-end">
                            <div>
                              <label className="block text-[11px] font-semibold mb-1">
                                New Date
                              </label>
                              <input
                                type="date"
                                value={reschedDate}
                                onChange={(e) => setReschedDate(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/15 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold mb-1">
                                New Slot
                              </label>
                              <select
                                value={reschedSlot}
                                onChange={(e) => setReschedSlot(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/15 text-xs"
                              >
                                {RESCHEDULE_SLOTS.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                rescheduleBooking(bk.id, reschedDate, reschedSlot);
                                setRescheduleTargetId(null);
                              }}
                              className="h-9 rounded-lg bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                            >
                              Save New Time
                            </button>
                          </div>
                        )}

                        {/* Inline Cancel Form */}
                        {cancelTargetId === bk.id && (
                          <div className="p-4 rounded-xl bg-[#C8643C]/10 border border-[#C8643C]/30 flex flex-col sm:flex-row gap-3 items-end">
                            <div className="flex-1 w-full">
                              <label className="block text-[11px] font-semibold mb-1">
                                Cancellation Reason
                              </label>
                              <input
                                type="text"
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[#FFFDF8] dark:bg-[#0B2B2B] border border-[#0B2B2B]/15 text-xs"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                cancelBooking(bk.id, cancelReason);
                                setCancelTargetId(null);
                              }}
                              className="h-9 px-4 rounded-lg bg-[#C8643C] text-[#FFFDF8] text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Confirm Cancel
                            </button>
                          </div>
                        )}

                        {/* Compact Timeline */}
                        <div className="pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0] mb-2.5">
                            Booking Timeline
                          </p>
                          <div className="grid sm:grid-cols-3 gap-3">
                            {bk.timeline.map((ev) => (
                              <div
                                key={ev.id}
                                className="p-3 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/55 text-[11px]"
                              >
                                <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] flex items-center gap-1.5">
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      ev.status === 'cancelled'
                                        ? 'text-[#C8643C]'
                                        : 'text-[#E8A34F]'
                                    }`}
                                  />
                                  <span>{ev.title}</span>
                                </p>
                                <p className="text-[#6B6B6B] dark:text-[#9DB4A0] mt-1">
                                  {ev.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: VISIT SCHEDULE */}
            {activeTab === 'visits' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Visit Schedule &amp; Open House RSVPs
                  </h2>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Private walkthroughs and open house appointments booked from
                    property detail pages.
                  </p>
                </div>

                {viewingBookings.length === 0 ? (
                  <div className="card-surface rounded-2xl p-10 text-center space-y-3">
                    <Calendar className="w-9 h-9 mx-auto text-[#C8643C]" />
                    <p className="font-display text-xl font-semibold">
                      No scheduled viewings yet
                    </p>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Visit any listing page to RSVP for an open house or book a
                      private viewing.
                    </p>
                    <Link
                      href="/buy"
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold"
                    >
                      Explore Residences
                    </Link>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {viewingBookings.map((v) => (
                      <div
                        key={v.id}
                        className="card-surface rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8643C] dark:text-[#E8A34F]">
                            {v.bookingType === 'open-house'
                              ? 'Open House RSVP'
                              : 'Private Viewing'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[11px] font-semibold">
                            {v.status ?? 'Confirmed'}
                          </span>
                        </div>
                        <Link
                          href={`/properties/${v.propertyId}`}
                          className="font-display text-lg font-semibold block hover:text-[#C8643C]"
                        >
                          {v.propertyTitle}
                        </Link>
                        <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#C8643C]" />
                          <span>{v.slotLabel}</span>
                        </p>
                        <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                          Attendee: {v.name} ({v.email})
                        </p>

                        {v.status !== 'Cancelled' && (
                          <div className="pt-2 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setVisitReschedId(
                                  visitReschedId === v.id ? null : v.id
                                )
                              }
                              className="h-8 px-3 rounded-lg bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#F3EBDD] dark:text-[#0B2B2B] text-[11px] font-semibold cursor-pointer"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => cancelViewingBooking(v.id)}
                              className="h-8 px-3 rounded-lg border border-[#C8643C]/40 text-[#C8643C] dark:text-[#E8A34F] text-[11px] font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {visitReschedId === v.id && (
                          <div className="pt-2 flex gap-2">
                            <input
                              type="text"
                              value={visitNewSlot}
                              onChange={(e) => setVisitNewSlot(e.target.value)}
                              className="flex-1 h-9 px-2.5 rounded-lg bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/15 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                rescheduleViewingBooking(v.id, visitNewSlot);
                                setVisitReschedId(null);
                              }}
                              className="h-9 px-3 rounded-lg bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: WISHLIST & SAVED MORTGAGE PLANS */}
            {activeTab === 'wishlist' && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Wishlisted Residences ({wishlistedProperties.length})
                  </h2>
                  {wishlistedProperties.length === 0 ? (
                    <div className="card-surface rounded-2xl p-8 text-center space-y-3">
                      <Heart className="w-8 h-8 mx-auto text-[#C8643C]" />
                      <p className="font-display text-lg font-semibold">
                        Your wishlist is empty
                      </p>
                      <Link
                        href="/buy"
                        className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold"
                      >
                        Browse Homes
                      </Link>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-5">
                      {wishlistedProperties.map((prop) => (
                        <div
                          key={prop.id}
                          className="card-surface rounded-2xl overflow-hidden flex flex-col"
                        >
                          <div className="relative h-44 bg-[#123C3A]">
                            <Image
                              src={prop.image}
                              alt={prop.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 420px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => toggleSave(prop.id)}
                              aria-label={`Remove ${prop.title} from wishlist`}
                              className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-[#FFFDF8]/92 text-[#C8643C] flex items-center justify-center cursor-pointer"
                            >
                              <Heart className="w-4 h-4 fill-current" />
                            </button>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div>
                              <Link
                                href={`/properties/${prop.id}`}
                                className="font-display text-lg font-semibold hover:text-[#C8643C]"
                              >
                                {prop.title}
                              </Link>
                              <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 text-[#C8643C]" />
                                <span>
                                  {prop.neighborhood}, {prop.city}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
                              <span className="font-display text-lg font-semibold tabular-nums">
                                {formatPropertyPrice(
                                  prop.price,
                                  prop.mode,
                                  currency,
                                  market,
                                  { compact: prop.price >= 1_000_000 }
                                )}
                              </span>
                              <Link
                                href={`/book?property=${prop.id}`}
                                className="h-8 px-3 rounded-lg bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C] text-xs font-semibold inline-flex items-center gap-1"
                              >
                                <span>Book Visit</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Saved Mortgage Plans */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-[#C8643C]" />
                      <span>Saved Mortgage Plans ({savedCalculations.length})</span>
                    </h3>
                    <Link
                      href="/mortgage-calculator"
                      className="text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline"
                    >
                      Open Mortgage Calculator →
                    </Link>
                  </div>

                  {savedCalculations.length === 0 ? (
                    <div className="card-surface rounded-2xl p-6 text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      No saved mortgage plans yet. Save a calculation on the
                      Mortgage Calculator or any listing page to compare here.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {savedCalculations.map((calc) => (
                        <div
                          key={calc.id}
                          className="card-surface rounded-2xl p-5 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 text-xs">
                            <p className="font-display text-base font-semibold">
                              {calc.label}
                            </p>
                            <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                              {calc.downPaymentPercent}% down ·{' '}
                              {calc.annualInterestRate}% APR ·{' '}
                              {Math.round(calc.tenureMonths / 12)} yrs
                            </p>
                            <p className="font-semibold text-[#C8643C] dark:text-[#E8A34F] tabular-nums">
                              Monthly payment:{' '}
                              {formatUsdPrice(calc.monthlyEmiUsd, currency, {
                                locale: market.locale,
                              })}
                              /mo
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteSavedCalculation(calc.id)}
                            aria-label="Delete saved mortgage plan"
                            className="p-2 rounded-lg text-[#6B6B6B] hover:text-[#C8643C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: SAVED SEARCHES WITH ALERTS */}
            {activeTab === 'searches' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Saved Searches &amp; Price Alerts
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Configure Instant, Daily, Weekly, or Paused market alerts
                      for each custom search.
                    </p>
                  </div>
                  <Link
                    href="/buy"
                    className="h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Create New Search</span>
                  </Link>
                </div>

                {savedSearches.length === 0 ? (
                  <div className="card-surface rounded-2xl p-10 text-center space-y-3">
                    <Search className="w-9 h-9 mx-auto text-[#C8643C]" />
                    <p className="font-display text-xl font-semibold">
                      No saved searches yet
                    </p>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Apply filters on the Buy or Rent page and click &ldquo;Save
                      Search&rdquo; to activate alerts.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedSearches.map((s) => (
                      <div
                        key={s.id}
                        className="card-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="font-display text-lg font-semibold">
                            {s.name}
                          </p>
                          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                            Mode: {s.filters.mode.toUpperCase()} · Location:{' '}
                            {s.filters.location || 'All Cities'} · Min Beds:{' '}
                            {s.filters.minBedrooms || 'Any'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <label className="text-[11px] font-semibold text-[#6B6B6B] dark:text-[#9DB4A0]">
                            Alert:
                          </label>
                          <select
                            aria-label={`Alert cadence for ${s.name}`}
                            value={s.alertFrequency ?? 'daily'}
                            onChange={(e) =>
                              updateSavedSearchAlert(
                                s.id,
                                e.target.value as AlertFrequency
                              )
                            }
                            className="h-9 px-3 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs font-semibold cursor-pointer"
                          >
                            <option value="instant">Instant Push/Email</option>
                            <option value="daily">Daily Digest</option>
                            <option value="weekly">Weekly Summary</option>
                            <option value="paused">Paused</option>
                          </select>
                          <Link
                            href={s.filters.mode === 'rent' ? '/rent' : '/buy'}
                            className="h-9 px-3.5 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#F3EBDD] dark:text-[#0B2B2B] text-xs font-semibold inline-flex items-center"
                          >
                            Run Search
                          </Link>
                          <button
                            type="button"
                            onClick={() => deleteSavedSearch(s.id)}
                            aria-label={`Delete saved search ${s.name}`}
                            className="p-2 rounded-xl text-[#6B6B6B] hover:text-[#C8643C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: ENQUIRIES (ADVISOR CHAT + MORTGAGE APPLICATIONS) */}
            {activeTab === 'enquiries' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Advisor Conversations &amp; Mortgage Enquiries
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Continue live conversations with senior advisors or check
                      lender pre-approval statuses.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openChatWidget()}
                    className="h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Open Advisor Chat</span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {chatThreads.map((thread) => {
                    const lastMsg = thread.messages[thread.messages.length - 1];
                    return (
                      <div
                        key={thread.id}
                        className="card-surface rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-[#0B2B2B] text-[#E8A34F] font-display font-semibold flex items-center justify-center">
                              {thread.agentInitials}
                            </div>
                            <div>
                              <p className="text-sm font-semibold">
                                {thread.agentName}
                              </p>
                              <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                                {thread.propertyTitle ?? thread.agentTitle}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                            {thread.messages.length} msgs
                          </span>
                        </div>
                        {lastMsg && (
                          <p className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] line-clamp-2">
                            {lastMsg.text}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            openChatWidget({
                              agentId: thread.agentId,
                              propertyId: thread.propertyId,
                              propertyTitle: thread.propertyTitle,
                            })
                          }
                          className="h-9 px-3.5 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C] text-xs font-semibold cursor-pointer"
                        >
                          Reply in Chat
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Mortgage Pre-Approval Leads */}
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold">
                    Mortgage Pre-Approval Requests ({loanEnquiries.length})
                  </h3>
                  <div className="space-y-2.5">
                    {loanEnquiries.map((lead) => (
                      <div
                        key={lead.id}
                        className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-sm">
                            {lead.bankName} · {lead.interestRate}% APR
                          </p>
                          <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                            {lead.propertyTitle ?? 'General Pre-Approval'} · Loan:{' '}
                            {formatUsdPrice(lead.loanAmountUsd, currency, {
                              compact: true,
                              locale: market.locale,
                            })}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-[#0B2B2B] text-[#E8A34F] font-semibold">
                          {lead.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: DOCUMENTS VAULT */}
            {activeTab === 'documents' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Secure Document Vault
                  </h2>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Store proof of funds, KYC disclosures, mortgage pre-approval
                    letters, and booking receipts.
                  </p>
                </div>

                <form
                  onSubmit={handleUploadDoc}
                  className="card-surface rounded-2xl p-5 grid sm:grid-cols-4 gap-3 items-end"
                >
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Document Title
                    </label>
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="Proof of Funds Letter"
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Category
                    </label>
                    <select
                      value={docCategory}
                      onChange={(e) =>
                        setDocCategory(e.target.value as UserDocument['category'])
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-xs"
                    >
                      <option value="KYC / Proof of Funds">
                        KYC / Proof of Funds
                      </option>
                      <option value="Mortgage Letter">Mortgage Letter</option>
                      <option value="Booking Receipt">Booking Receipt</option>
                      <option value="Architectural Dossier">
                        Architectural Dossier
                      </option>
                      <option value="Listing Deed">Listing Deed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Select File
                    </label>
                    <input
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setDocFileName(file.name);
                          if (!docTitle) setDocTitle(file.name.replace(/\.[^.]+$/, ''));
                        }
                      }}
                      className="w-full text-[11px] file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#0B2B2B] file:text-[#FFFDF8] file:text-xs file:font-semibold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Document</span>
                  </button>
                </form>

                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[#C8643C] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {doc.title}
                          </p>
                          <p className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] truncate">
                            {doc.category} · {doc.fileName} · {doc.fileSizeLabel}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#F3EBDD] dark:bg-[#0B2B2B] text-[11px] font-semibold">
                          {doc.status}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addToast({
                              title: `Downloading ${doc.fileName}`,
                              description: 'Encrypted PDF prepared for export.',
                              variant: 'info',
                            })
                          }
                          aria-label={`Download ${doc.title}`}
                          className="p-2 rounded-lg border border-[#0B2B2B]/14 hover:border-[#C8643C] cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDocument(doc.id)}
                          aria-label={`Delete ${doc.title}`}
                          className="p-2 rounded-lg text-[#6B6B6B] hover:text-[#C8643C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Notifications Center
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      {unreadNotificationCount} unread alerts across bookings,
                      saved searches, and advisor replies.
                    </p>
                  </div>
                  {unreadNotificationCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="h-9 px-4 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#F3EBDD] dark:text-[#0B2B2B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark All Read</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`card-surface rounded-2xl p-4 flex items-start justify-between gap-4 ${
                        !n.read ? 'border-l-4 border-l-[#C8643C]' : 'opacity-80'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold flex items-center gap-2">
                          <span>{n.title}</span>
                          {!n.read && (
                            <span className="w-2 h-2 rounded-full bg-[#C8643C]" />
                          )}
                        </p>
                        <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                          {n.message}
                        </p>
                        <p className="text-[10px] text-[#6B6B6B] dark:text-[#9DB4A0]">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="h-8 px-3 rounded-lg border border-[#0B2B2B]/15 text-[11px] font-semibold cursor-pointer shrink-0"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 8: MY LISTED PROPERTIES */}
            {activeTab === 'listings' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      My Listed Properties ({userListings.length})
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Manage residences you have submitted via the List Your
                      Property multi-step wizard.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openListPropertyModal}
                    className="h-9 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Property</span>
                  </button>
                </div>

                {userListings.length === 0 ? (
                  <div className="card-surface rounded-2xl p-10 text-center space-y-3">
                    <Building2 className="w-9 h-9 mx-auto text-[#C8643C]" />
                    <p className="font-display text-xl font-semibold">
                      You have not listed any properties yet
                    </p>
                    <button
                      type="button"
                      onClick={openListPropertyModal}
                      className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                    >
                      Launch Listing Wizard
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userListings.map((item) => (
                      <div
                        key={item.id}
                        className="card-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-[#0B2B2B] text-[#E8A34F] text-[11px] font-semibold">
                              {item.status}
                            </span>
                            <span className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B] dark:text-[#9DB4A0]">
                              {item.mode} · {item.category}
                            </span>
                          </div>
                          <p className="font-display text-xl font-semibold">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                            {item.neighborhood}, {item.city} · {item.bedrooms}{' '}
                            Beds · {formatArea(item.sqft, areaUnit, market.locale)}{' '}
                            ·{' '}
                            <strong className="text-[#0B2B2B] dark:text-[#FFFDF8]">
                              {formatUsdPrice(item.priceUsd, currency, {
                                locale: market.locale,
                              })}
                            </strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Listing status for ${item.title}`}
                            value={item.status}
                            onChange={(e) =>
                              updateUserListingStatus(
                                item.id,
                                e.target.value as typeof item.status
                              )
                            }
                            className="h-9 px-3 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/14 text-xs font-semibold cursor-pointer"
                          >
                            <option value="Under Review">Under Review</option>
                            <option value="Published">Published</option>
                            <option value="Paused">Paused</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteUserListing(item.id)}
                            aria-label={`Delete listing ${item.title}`}
                            className="p-2 rounded-xl text-[#6B6B6B] hover:text-[#C8643C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 9: PROFILE & SETTINGS */}
            {activeTab === 'settings' && (
              <form
                onSubmit={handleSaveProfile}
                className="card-surface rounded-2xl p-6 sm:p-7 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Account Profile &amp; Preferences
                    </h2>
                    <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                      Update contact details and alert channels used across
                      bookings and advisor chat.
                    </p>
                  </div>
                  {signedInUser ? (
                    <button
                      type="button"
                      onClick={signOut}
                      className="h-9 px-4 rounded-xl border border-[#C8643C]/40 text-[#C8643C] dark:text-[#E8A34F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={openAuthModal}
                      className="h-9 px-4 rounded-xl bg-[#0B2B2B] text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                    >
                      Sign In / Verify OTP
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Primary City
                    </label>
                    <input
                      type="text"
                      value={profileCity}
                      onChange={(e) => setProfileCity(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Acquisition Brief / Bio
                  </label>
                  <textarea
                    rows={3}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                  />
                </div>

                <div className="pt-4 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8643C] dark:text-[#E8A34F]">
                    Alert Preferences
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    {[
                      {
                        label: 'Email booking confirmations & dossiers',
                        checked: emailAlerts,
                        set: setEmailAlerts,
                      },
                      {
                        label: 'SMS appointment reminders',
                        checked: smsUpdates,
                        set: setSmsUpdates,
                      },
                      {
                        label: 'Price-drop alerts on saved listings',
                        checked: priceDropAlerts,
                        set: setPriceDropAlerts,
                      },
                      {
                        label: 'Quarterly architectural market briefs',
                        checked: marketingBriefs,
                        set: setMarketingBriefs,
                      },
                    ].map((opt) => (
                      <label
                        key={opt.label}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/55 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={opt.checked}
                          onChange={(e) => opt.set(e.target.checked)}
                          className="w-4 h-4 accent-[#C8643C]"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <span className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#C8643C]" />
                    <span>Saved locally to your private browser session</span>
                  </span>
                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
