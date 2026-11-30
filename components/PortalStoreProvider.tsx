'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { I18nextProvider } from 'react-i18next';
import { AlertTriangle, ExternalLink, X } from 'lucide-react';
import {
  DEFAULT_MARKET_ID,
  detectVisitorMarket,
  getMarketProfile,
  MARKETS,
  type AreaUnit,
  type MarketId,
  type MarketProfile,
  type SupportedCurrency,
  type SupportedLanguage,
} from '@/config/markets';
import { CURRENCIES, type CurrencyCode } from '@/lib/currency';
import {
  applyBrandingToDocument,
  DEFAULT_BRANDING,
  DEFAULT_INTEGRATIONS,
} from '@/lib/branding';
import {
  applyBookingCancellation,
  applyBookingReschedule,
  buildAdvisorAutoReply,
  generateBookingCode,
} from '@/lib/bookingFlow';
import i18n from '@/lib/i18n';
import type {
  AgentEnquiryThread,
  AlertFrequency,
  AuthProviderType,
  BookingOrder,
  BrandingSettings,
  CookiePreferences,
  IntegrationSettings,
  LoanEnquiry,
  LoanLeadStatus,
  PortalNotification,
  SavedCalculation,
  SavedSearch,
  ToastItem,
  UserDocument,
  UserListedProperty,
  UserProfile,
  ViewingBooking,
} from '@/lib/types';

export interface LoanApplyPrefill {
  bankName: string;
  interestRate: number;
  propertyId?: string;
  propertyTitle?: string;
  loanAmountUsd: number;
  monthlyEmiUsd: number;
}

export interface ChatContextTarget {
  agentId?: string;
  propertyId?: string;
  propertyTitle?: string;
}

interface PortalStoreValue {
  // Theme
  isDark: boolean;
  toggleTheme: () => void;
  // Market, Currency, Area Unit, Language
  marketId: MarketId;
  market: MarketProfile;
  setMarketId: (id: MarketId, opts?: { syncDefaults?: boolean }) => void;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  areaUnit: AreaUnit;
  setAreaUnit: (unit: AreaUnit) => void;
  toggleAreaUnit: () => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  // Visitor geo suggestion
  suggestedMarketId: MarketId | null;
  acceptSuggestedMarket: () => void;
  dismissSuggestedMarket: () => void;
  // White-label Branding & Integrations
  branding: BrandingSettings;
  updateBranding: (patch: Partial<BrandingSettings>) => void;
  resetBranding: () => void;
  integrations: IntegrationSettings;
  updateIntegrations: (patch: Partial<IntegrationSettings>) => void;
  // Legal & Cookie Preferences
  cookiePrefs: CookiePreferences;
  updateCookiePrefs: (patch: Partial<CookiePreferences>) => void;
  cookieModalOpen: boolean;
  openCookieModal: () => void;
  closeCookieModal: () => void;
  ccpaModalOpen: boolean;
  openCcpaModal: () => void;
  closeCcpaModal: () => void;
  // Saved / Compare / Searches / Calculations / Leads
  savedIds: Set<string>;
  toggleSave: (propertyId: string) => void;
  compareIds: string[];
  toggleCompare: (propertyId: string) => { added: boolean; limitReached: boolean };
  removeCompare: (propertyId: string) => void;
  clearCompare: () => void;
  compareNotice: string | null;
  dismissCompareNotice: () => void;
  savedSearches: SavedSearch[];
  addSavedSearch: (search: SavedSearch) => void;
  deleteSavedSearch: (id: string) => void;
  updateSavedSearchAlert: (id: string, freq: AlertFrequency) => void;
  savedCalculations: SavedCalculation[];
  addSavedCalculation: (calc: SavedCalculation) => void;
  deleteSavedCalculation: (id: string) => void;
  loanEnquiries: LoanEnquiry[];
  addLoanEnquiry: (
    enquiry: Omit<LoanEnquiry, 'id' | 'createdAt' | 'status'>
  ) => LoanEnquiry;
  updateLoanEnquiryStatus: (id: string, status: LoanLeadStatus) => void;
  viewingBookings: ViewingBooking[];
  addViewingBooking: (
    booking: Omit<ViewingBooking, 'id' | 'createdAt'>
  ) => ViewingBooking;
  rescheduleViewingBooking: (id: string, newSlotLabel: string) => void;
  cancelViewingBooking: (id: string) => void;
  // Phase 5: Toasts, Auth Profile, E-Commerce Bookings, Documents, Notifications, Chat, Listed Properties
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  signedInUser: string | null;
  userProfile: UserProfile | null;
  signIn: (
    name: string,
    opts?: { email?: string; phone?: string; provider?: AuthProviderType }
  ) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  signOut: () => void;
  bookings: BookingOrder[];
  createBooking: (
    input: Omit<BookingOrder, 'id' | 'bookingCode' | 'createdAt' | 'timeline'>
  ) => BookingOrder;
  rescheduleBooking: (id: string, newDate: string, newSlot: string) => void;
  cancelBooking: (id: string, reason: string) => void;
  documents: UserDocument[];
  addDocument: (doc: Omit<UserDocument, 'id' | 'uploadedAt'>) => void;
  deleteDocument: (id: string) => void;
  notifications: PortalNotification[];
  unreadNotificationCount: number;
  addNotification: (n: Omit<PortalNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  chatThreads: AgentEnquiryThread[];
  chatWidgetOpen: boolean;
  activeChatContext: ChatContextTarget | null;
  openChatWidget: (ctx?: ChatContextTarget) => void;
  closeChatWidget: () => void;
  sendChatMessage: (input: {
    threadId: string | null;
    text: string;
    agentId: string;
    agentName: string;
    agentTitle: string;
    agentInitials: string;
    propertyId?: string;
    propertyTitle?: string;
  }) => void;
  userListings: UserListedProperty[];
  addUserListing: (
    listing: Omit<UserListedProperty, 'id' | 'createdAt' | 'status'>
  ) => UserListedProperty;
  updateUserListingStatus: (
    id: string,
    status: UserListedProperty['status']
  ) => void;
  deleteUserListing: (id: string) => void;
  // Modals
  loanModalPrefill: LoanApplyPrefill | null;
  openLoanModal: (prefill: LoanApplyPrefill) => void;
  closeLoanModal: () => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  listPropertyModalOpen: boolean;
  openListPropertyModal: () => void;
  closeListPropertyModal: () => void;
}

const PortalStoreContext = createContext<PortalStoreValue | null>(null);

const SEED_LOAN_ENQUIRIES: LoanEnquiry[] = [
  {
    id: 'lead-seed-201',
    createdAt: '2026-11-20T14:20:00.000Z',
    bankName: 'Chase Private Client Mortgage',
    interestRate: 6.45,
    propertyId: 'prop-cliffside-malibu',
    propertyTitle: 'The Solis Bluff Pavilion',
    loanAmountUsd: 9_960_000,
    monthlyEmiUsd: 62_624,
    currency: 'USD',
    marketId: 'US',
    applicantName: 'Claire H. Lindqvist',
    phone: '+1 (310) 555-0194',
    monthlyIncomeInCurrency: 215_000,
    employmentType: 'Salaried',
    city: 'Los Angeles',
    consentAccepted: true,
    status: 'Pre-Approved',
  },
  {
    id: 'lead-seed-202',
    createdAt: '2026-11-21T09:45:00.000Z',
    bankName: 'Barclays Premier Mortgages',
    interestRate: 4.49,
    propertyId: 'prop-uk-belgravia-townhouse',
    propertyTitle: 'Wilton Crescent Freehold Townhouse',
    loanAmountUsd: 7_840_000,
    monthlyEmiUsd: 39_678,
    currency: 'GBP',
    marketId: 'UK',
    applicantName: 'Oliver & Hannah Pemberton',
    phone: '+44 20 7946 0841',
    monthlyIncomeInCurrency: 128_000,
    employmentType: 'Business Owner',
    city: 'London',
    consentAccepted: true,
    status: 'Under Review',
  },
  {
    id: 'lead-seed-203',
    createdAt: '2026-11-22T07:10:00.000Z',
    bankName: 'Macquarie Private Home Loans',
    interestRate: 5.99,
    propertyId: 'prop-au-vaucluse-harbour',
    propertyTitle: 'Vaucluse Sandstone Harbour Villa',
    loanAmountUsd: 5_960_000,
    monthlyEmiUsd: 35_695,
    currency: 'AUD',
    marketId: 'AU',
    applicantName: 'Liam & Chloe Gallagher',
    phone: '+61 2 8000 4192',
    monthlyIncomeInCurrency: 145_000,
    employmentType: 'Self-Employed',
    city: 'Sydney',
    consentAccepted: true,
    status: 'New',
  },
];

const SEED_VIEWINGS: ViewingBooking[] = [
  {
    id: 'view-seed-1',
    createdAt: '2026-11-21T16:15:00.000Z',
    propertyId: 'prop-skyline-penthouse',
    propertyTitle: 'The Mercer Crown Penthouse',
    marketId: 'US',
    bookingType: 'open-house',
    slotLabel: 'Sat, Dec 6 · 1:00 PM – 4:00 PM',
    name: 'Daniel Vance',
    email: 'daniel.vance@example.com',
    phone: '+1 (917) 555-0148',
    consentAccepted: true,
    status: 'Confirmed',
  },
];

const SEED_BOOKINGS: BookingOrder[] = [
  {
    id: 'bk-seed-1',
    bookingCode: 'BK-2026-4182',
    createdAt: '2026-11-20T11:30:00.000Z',
    propertyId: 'prop-cliffside-malibu',
    propertyTitle: 'The Solis Bluff Pavilion',
    propertyCity: 'Malibu',
    propertyImage: '/images/prop-villa.jpg',
    propertyPriceUsd: 12450000,
    marketId: 'US',
    intent: 'token',
    visitMode: 'in-person',
    visitDate: '2026-12-08',
    visitTimeSlot: '4:30 PM (Golden Hour)',
    tokenAmountUsd: 25000,
    paymentMethod: 'card',
    paymentReference: 'TXN-4182-ESCROW',
    paymentSummaryLabel: 'Visa ending 4242',
    guestName: 'Claire Thornton',
    guestEmail: 'claire@privateoffice.io',
    guestPhone: '+1 (310) 555-0194',
    advisorName: 'Eleanor Vance-Sterling',
    status: 'Token Paid',
    timeline: [
      {
        id: 'tl-1',
        timestamp: '2026-11-20T11:30:00.000Z',
        title: 'Priority Token Reservation Confirmed',
        description: 'Refundable hold authorized via Visa ending 4242.',
        status: 'completed',
      },
      {
        id: 'tl-2',
        timestamp: '2026-11-20T11:32:00.000Z',
        title: 'Assigned to Eleanor Vance-Sterling',
        description: 'Dossier, floor plan, and gate access instructions queued for email & SMS.',
        status: 'completed',
      },
      {
        id: 'tl-3',
        timestamp: '2026-11-20T11:35:00.000Z',
        title: 'Escrow & Conveyancing Onboarding',
        description: 'Scheduled window: 2026-12-08 · 4:30 PM (Golden Hour).',
        status: 'current',
      },
    ],
  },
];

const SEED_SAVED_SEARCHES: SavedSearch[] = [
  {
    id: 'ss-seed-1',
    name: 'Malibu & Coastal Villas (4+ Beds)',
    createdAt: '2026-11-18T09:00:00.000Z',
    sort: 'featured',
    alertFrequency: 'instant',
    filters: {
      mode: 'buy',
      query: 'Malibu',
      categories: ['Villa'],
      city: 'All',
      minPrice: 0,
      maxPrice: 25000000,
      minBedrooms: 4,
      minBathrooms: 3,
      minSqft: 3000,
      furnishing: 'All',
      minParking: 0,
      amenities: [],
      possessionStatus: 'All',
      postedBy: 'All',
      verifiedOnly: true,
    },
  },
];

const SEED_DOCUMENTS: UserDocument[] = [
  {
    id: 'doc-1',
    title: 'Priority Token Escrow Receipt (BK-2026-4182)',
    category: 'Booking Receipt',
    fileName: 'BK-2026-4182-Escrow-Receipt.pdf',
    fileSizeLabel: '420 KB',
    uploadedAt: '2026-11-20',
    status: 'Verified',
    relatedPropertyTitle: 'The Solis Bluff Pavilion',
  },
  {
    id: 'doc-2',
    title: 'Architectural Floor Plans & Coastal Survey',
    category: 'Architectural Dossier',
    fileName: 'Solis-Bluff-Architectural-Dossier.pdf',
    fileSizeLabel: '3.8 MB',
    uploadedAt: '2026-11-19',
    status: 'Available',
    relatedPropertyTitle: 'The Solis Bluff Pavilion',
  },
];

const SEED_NOTIFICATIONS: PortalNotification[] = [
  {
    id: 'not-1',
    title: 'Token Hold Confirmed · BK-2026-4182',
    message: 'Your 72-hour priority hold for The Solis Bluff Pavilion is active.',
    category: 'booking',
    createdAt: '2026-11-22T10:15:00.000Z',
    read: false,
    href: '/dashboard?tab=bookings',
  },
  {
    id: 'not-2',
    title: 'New Match for Your Saved Search',
    message: '2 architectural residences matched your Malibu & Coastal Villas alert.',
    category: 'alert',
    createdAt: '2026-11-21T16:40:00.000Z',
    read: false,
    href: '/buy',
  },
];

const SEED_CHAT_THREADS: AgentEnquiryThread[] = [
  {
    id: 'chat-seed-1',
    agentId: 'agent-eleanor',
    agentName: 'Eleanor Vance-Sterling',
    agentTitle: 'Managing Partner, Coastal & Trophy Estates',
    agentInitials: 'EV',
    propertyId: 'prop-cliffside-malibu',
    propertyTitle: 'The Solis Bluff Pavilion',
    updatedAt: '2026-11-22T09:10:00.000Z',
    unread: false,
    messages: [
      {
        id: 'm-1',
        sender: 'agent',
        text: 'Welcome to our Private Advisory Desk. I can share architectural dossiers, arrange private tours, or walk you through the refundable priority token hold.',
        timestamp: '2026-11-22T09:10:00.000Z',
      },
    ],
  },
];

const DEFAULT_COOKIES: CookiePreferences = {
  decided: false,
  necessary: true,
  analytics: false,
  marketing: false,
  ccpaDoNotSell: false,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function PortalStoreProvider({ children }: { children: React.ReactNode }) {
  const defaultProfile = MARKETS[DEFAULT_MARKET_ID];

  const [isDark, setIsDark] = useState(false);
  const [marketId, setMarketIdState] = useState<MarketId>(DEFAULT_MARKET_ID);
  const [currency, setCurrencyState] = useState<SupportedCurrency>(
    defaultProfile.currency
  );
  const [areaUnit, setAreaUnitState] = useState<AreaUnit>(
    defaultProfile.defaultAreaUnit
  );
  const [language, setLanguageState] = useState<SupportedLanguage>(
    defaultProfile.defaultLanguage
  );
  const [suggestedMarketId, setSuggestedMarketId] = useState<MarketId | null>(null);

  const [branding, setBranding] = useState<BrandingSettings>(DEFAULT_BRANDING);
  const [integrations, setIntegrations] =
    useState<IntegrationSettings>(DEFAULT_INTEGRATIONS);
  const [cookiePrefs, setCookiePrefs] =
    useState<CookiePreferences>(DEFAULT_COOKIES);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [ccpaModalOpen, setCcpaModalOpen] = useState(false);

  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);
  const [savedSearches, setSavedSearches] =
    useState<SavedSearch[]>(SEED_SAVED_SEARCHES);
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [loanEnquiries, setLoanEnquiries] =
    useState<LoanEnquiry[]>(SEED_LOAN_ENQUIRIES);
  const [viewingBookings, setViewingBookings] =
    useState<ViewingBooking[]>(SEED_VIEWINGS);

  // Phase 5 states
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [signedInUser, setSignedInUser] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<BookingOrder[]>(SEED_BOOKINGS);
  const [documents, setDocuments] = useState<UserDocument[]>(SEED_DOCUMENTS);
  const [notifications, setNotifications] =
    useState<PortalNotification[]>(SEED_NOTIFICATIONS);
  const [chatThreads, setChatThreads] =
    useState<AgentEnquiryThread[]>(SEED_CHAT_THREADS);
  const [chatWidgetOpen, setChatWidgetOpen] = useState(false);
  const [activeChatContext, setActiveChatContext] =
    useState<ChatContextTarget | null>(null);
  const [userListings, setUserListings] = useState<UserListedProperty[]>([]);

  const [loanModalPrefill, setLoanModalPrefill] =
    useState<LoanApplyPrefill | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [listPropertyModalOpen, setListPropertyModalOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const market = useMemo(() => getMarketProfile(marketId), [marketId]);
  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Toast helpers
  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Hydrate client state cleanly after mount
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const darkActive = document.documentElement.classList.contains('dark');
      setIsDark(darkActive);

      try {
        let activeMkt: MarketId = DEFAULT_MARKET_ID;
        const storedMarket = window.localStorage.getItem('portal-market');
        if (storedMarket && storedMarket in MARKETS) {
          activeMkt = storedMarket as MarketId;
          setMarketIdState(activeMkt);
        }

        const storedCurrency = window.localStorage.getItem('portal-currency');
        if (storedCurrency && storedCurrency in CURRENCIES) {
          setCurrencyState(storedCurrency as SupportedCurrency);
        } else {
          setCurrencyState(MARKETS[activeMkt].currency);
        }

        const storedUnit = window.localStorage.getItem('portal-unit');
        if (storedUnit === 'sqft' || storedUnit === 'sqm') {
          setAreaUnitState(storedUnit);
        } else {
          setAreaUnitState(MARKETS[activeMkt].defaultAreaUnit);
        }

        const storedLang = window.localStorage.getItem('portal-lang');
        if (
          storedLang === 'en' ||
          storedLang === 'es' ||
          storedLang === 'fr' ||
          storedLang === 'de'
        ) {
          setLanguageState(storedLang);
          void i18n.changeLanguage(storedLang);
        }

        const storedBranding = safeReadJson<Partial<BrandingSettings> | null>(
          'portal-branding',
          null
        );
        if (storedBranding) {
          const merged = {
            ...DEFAULT_BRANDING,
            ...storedBranding,
            socialLinks: {
              ...DEFAULT_BRANDING.socialLinks,
              ...(storedBranding.socialLinks ?? {}),
            },
          };
          setBranding(merged);
          applyBrandingToDocument(merged, darkActive);
        }

        const storedIntegrations = safeReadJson<Partial<IntegrationSettings> | null>(
          'portal-integrations',
          null
        );
        if (storedIntegrations) {
          setIntegrations((prev) => ({ ...prev, ...storedIntegrations }));
        }

        const storedCookies = safeReadJson<CookiePreferences | null>(
          'portal-cookie-prefs',
          null
        );
        if (storedCookies) setCookiePrefs(storedCookies);

        const savedArr = safeReadJson<string[]>('vespera-saved', []);
        if (Array.isArray(savedArr)) {
          setSavedIds(new Set(savedArr.filter((v) => typeof v === 'string')));
        }

        const cmpArr = safeReadJson<string[]>('vespera-compare', []);
        if (Array.isArray(cmpArr)) {
          setCompareIds(cmpArr.filter((v) => typeof v === 'string').slice(0, 4));
        }

        const searches = safeReadJson<SavedSearch[] | null>(
          'vespera-saved-searches',
          null
        );
        if (Array.isArray(searches) && searches.length > 0) {
          setSavedSearches(searches);
        }

        const calcs = safeReadJson<SavedCalculation[]>(
          'vespera-saved-calculations',
          []
        );
        if (Array.isArray(calcs)) setSavedCalculations(calcs);

        const storedLeads = safeReadJson<LoanEnquiry[] | null>(
          'portal-mortgage-enquiries',
          null
        );
        if (Array.isArray(storedLeads) && storedLeads.length > 0) {
          setLoanEnquiries(storedLeads);
        }

        const storedViewings = safeReadJson<ViewingBooking[] | null>(
          'portal-viewings',
          null
        );
        if (Array.isArray(storedViewings) && storedViewings.length > 0) {
          setViewingBookings(storedViewings);
        }

        const storedUser = window.localStorage.getItem('vespera-user');
        if (storedUser) setSignedInUser(storedUser);

        const storedProfile = safeReadJson<UserProfile | null>(
          'portal-user-profile',
          null
        );
        if (storedProfile) setUserProfile(storedProfile);

        const storedBookings = safeReadJson<BookingOrder[] | null>(
          'portal-bookings-v1',
          null
        );
        if (Array.isArray(storedBookings) && storedBookings.length > 0) {
          setBookings(storedBookings);
        }

        const storedDocs = safeReadJson<UserDocument[] | null>(
          'portal-documents-v1',
          null
        );
        if (Array.isArray(storedDocs) && storedDocs.length > 0) {
          setDocuments(storedDocs);
        }

        const storedNotifs = safeReadJson<PortalNotification[] | null>(
          'portal-notifications-v1',
          null
        );
        if (Array.isArray(storedNotifs) && storedNotifs.length > 0) {
          setNotifications(storedNotifs);
        }

        const storedChats = safeReadJson<AgentEnquiryThread[] | null>(
          'portal-chat-threads-v1',
          null
        );
        if (Array.isArray(storedChats) && storedChats.length > 0) {
          setChatThreads(storedChats);
        }

        const storedUserListings = safeReadJson<UserListedProperty[] | null>(
          'portal-user-listings-v1',
          null
        );
        if (Array.isArray(storedUserListings)) {
          setUserListings(storedUserListings);
        }

        const geoDismissed = window.localStorage.getItem('portal-geo-dismissed');
        if (!geoDismissed) {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
          const detected = detectVisitorMarket(window.navigator.language, tz);
          if (detected !== activeMkt) {
            setSuggestedMarketId(detected);
          }
        }
      } catch {
        // Ignore restricted storage environments
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    applyBrandingToDocument(branding, isDark);
  }, [branding, isDark]);

  // Google Maps Demo Key Quota Defense
  useEffect(() => {
    const handleQuotaEvent = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaEvent);

    const win = window as unknown as { gm_authFailure?: () => void };
    const prevAuthFailure = win.gm_authFailure;
    win.gm_authFailure = () => {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      if (typeof prevAuthFailure === 'function') prevAuthFailure();
    };

    const origConsoleError = console.error;
    console.error = (...args: unknown[]) => {
      const msg = args
        .map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : ''))
        .join(' ');
      if (/OverQuotaMapError|QuotaExceededError|OVER_QUERY_LIMIT/i.test(msg)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      origConsoleError.apply(console, args);
    };

    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaEvent);
      win.gm_authFailure = prevAuthFailure;
      console.error = origConsoleError;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        window.localStorage.setItem('vespera-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const setMarketId = useCallback(
    (id: MarketId, opts?: { syncDefaults?: boolean }) => {
      const profile = getMarketProfile(id);
      setMarketIdState(profile.id);
      try {
        window.localStorage.setItem('portal-market', profile.id);
      } catch {
        // Ignore
      }
      if (opts?.syncDefaults !== false) {
        setCurrencyState(profile.currency);
        setAreaUnitState(profile.defaultAreaUnit);
        try {
          window.localStorage.setItem('portal-currency', profile.currency);
          window.localStorage.setItem('portal-unit', profile.defaultAreaUnit);
        } catch {
          // Ignore
        }
      }
      setSuggestedMarketId(null);
    },
    []
  );

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem('portal-currency', code);
    } catch {
      // Ignore
    }
  }, []);

  const setAreaUnit = useCallback((unit: AreaUnit) => {
    setAreaUnitState(unit);
    try {
      window.localStorage.setItem('portal-unit', unit);
    } catch {
      // Ignore
    }
  }, []);

  const toggleAreaUnit = useCallback(() => {
    setAreaUnitState((prev) => {
      const next = prev === 'sqft' ? 'sqm' : 'sqft';
      try {
        window.localStorage.setItem('portal-unit', next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    void i18n.changeLanguage(lang);
    try {
      window.localStorage.setItem('portal-lang', lang);
    } catch {
      // Ignore
    }
  }, []);

  const acceptSuggestedMarket = useCallback(() => {
    if (suggestedMarketId) {
      const target = getMarketProfile(suggestedMarketId);
      setMarketId(suggestedMarketId, { syncDefaults: true });
      setLanguage(target.defaultLanguage);
    }
    try {
      window.localStorage.setItem('portal-geo-dismissed', '1');
    } catch {
      // Ignore
    }
    setSuggestedMarketId(null);
  }, [suggestedMarketId, setMarketId, setLanguage]);

  const dismissSuggestedMarket = useCallback(() => {
    try {
      window.localStorage.setItem('portal-geo-dismissed', '1');
    } catch {
      // Ignore
    }
    setSuggestedMarketId(null);
  }, []);

  const updateBranding = useCallback((patch: Partial<BrandingSettings>) => {
    setBranding((prev) => {
      const next: BrandingSettings = {
        ...prev,
        ...patch,
        socialLinks: {
          ...prev.socialLinks,
          ...(patch.socialLinks ?? {}),
        },
      };
      safeWriteJson('portal-branding', next);
      return next;
    });
  }, []);

  const resetBranding = useCallback(() => {
    setBranding(DEFAULT_BRANDING);
    try {
      window.localStorage.removeItem('portal-branding');
    } catch {
      // Ignore
    }
  }, []);

  const updateIntegrations = useCallback((patch: Partial<IntegrationSettings>) => {
    setIntegrations((prev) => {
      const next: IntegrationSettings = { ...prev, ...patch };
      safeWriteJson('portal-integrations', next);
      return next;
    });
  }, []);

  const updateCookiePrefs = useCallback((patch: Partial<CookiePreferences>) => {
    setCookiePrefs((prev) => {
      const next: CookiePreferences = {
        ...prev,
        ...patch,
        necessary: true,
        updatedAt: new Date().toISOString(),
      };
      safeWriteJson('portal-cookie-prefs', next);
      return next;
    });
  }, []);

  const toggleSave = useCallback((propertyId: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(propertyId)) {
        next.delete(propertyId);
      } else {
        next.add(propertyId);
      }
      safeWriteJson('vespera-saved', Array.from(next));
      return next;
    });
  }, []);

  const toggleCompare = useCallback((propertyId: string) => {
    let outcome = { added: false, limitReached: false };
    setCompareIds((prev) => {
      if (prev.includes(propertyId)) {
        const next = prev.filter((id) => id !== propertyId);
        safeWriteJson('vespera-compare', next);
        outcome = { added: false, limitReached: false };
        return next;
      }
      if (prev.length >= 4) {
        setCompareNotice(
          'You can compare up to 4 residences at once. Remove one to add another.'
        );
        outcome = { added: false, limitReached: true };
        return prev;
      }
      const next = [...prev, propertyId];
      safeWriteJson('vespera-compare', next);
      setCompareNotice(null);
      outcome = { added: true, limitReached: false };
      return next;
    });
    return outcome;
  }, []);

  const removeCompare = useCallback((propertyId: string) => {
    setCompareIds((prev) => {
      const next = prev.filter((id) => id !== propertyId);
      safeWriteJson('vespera-compare', next);
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    safeWriteJson('vespera-compare', []);
  }, []);

  const dismissCompareNotice = useCallback(() => setCompareNotice(null), []);

  const addSavedSearch = useCallback((search: SavedSearch) => {
    setSavedSearches((prev) => {
      const next = [{ alertFrequency: 'instant' as AlertFrequency, ...search }, ...prev].slice(0, 12);
      safeWriteJson('vespera-saved-searches', next);
      return next;
    });
  }, []);

  const deleteSavedSearch = useCallback((id: string) => {
    setSavedSearches((prev) => {
      const next = prev.filter((s) => s.id !== id);
      safeWriteJson('vespera-saved-searches', next);
      return next;
    });
  }, []);

  const updateSavedSearchAlert = useCallback(
    (id: string, freq: AlertFrequency) => {
      setSavedSearches((prev) => {
        const next = prev.map((s) =>
          s.id === id ? { ...s, alertFrequency: freq } : s
        );
        safeWriteJson('vespera-saved-searches', next);
        return next;
      });
    },
    []
  );

  const addSavedCalculation = useCallback((calc: SavedCalculation) => {
    setSavedCalculations((prev) => {
      const next = [calc, ...prev].slice(0, 20);
      safeWriteJson('vespera-saved-calculations', next);
      return next;
    });
  }, []);

  const deleteSavedCalculation = useCallback((id: string) => {
    setSavedCalculations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      safeWriteJson('vespera-saved-calculations', next);
      return next;
    });
  }, []);

  const addLoanEnquiry = useCallback(
    (enquiry: Omit<LoanEnquiry, 'id' | 'createdAt' | 'status'>): LoanEnquiry => {
      const created: LoanEnquiry = {
        ...enquiry,
        id: `lead-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'New',
      };
      setLoanEnquiries((prev) => {
        const next = [created, ...prev];
        safeWriteJson('portal-mortgage-enquiries', next);
        return next;
      });
      return created;
    },
    []
  );

  const updateLoanEnquiryStatus = useCallback(
    (id: string, status: LoanLeadStatus) => {
      setLoanEnquiries((prev) => {
        const next = prev.map((lead) =>
          lead.id === id ? { ...lead, status } : lead
        );
        safeWriteJson('portal-mortgage-enquiries', next);
        return next;
      });
    },
    []
  );

  const addViewingBooking = useCallback(
    (booking: Omit<ViewingBooking, 'id' | 'createdAt'>): ViewingBooking => {
      const created: ViewingBooking = {
        ...booking,
        id: `view-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
      };
      setViewingBookings((prev) => {
        const next = [created, ...prev];
        safeWriteJson('portal-viewings', next);
        return next;
      });
      return created;
    },
    []
  );

  const rescheduleViewingBooking = useCallback(
    (id: string, newSlotLabel: string) => {
      setViewingBookings((prev) => {
        const next = prev.map((v) =>
          v.id === id
            ? { ...v, slotLabel: newSlotLabel, status: 'Rescheduled' as const }
            : v
        );
        safeWriteJson('portal-viewings', next);
        return next;
      });
    },
    []
  );

  const cancelViewingBooking = useCallback((id: string) => {
    setViewingBookings((prev) => {
      const next = prev.map((v) =>
        v.id === id ? { ...v, status: 'Cancelled' as const } : v
      );
      safeWriteJson('portal-viewings', next);
      return next;
    });
  }, []);

  const addNotification = useCallback(
    (n: Omit<PortalNotification, 'id' | 'createdAt' | 'read'>) => {
      const item: PortalNotification = {
        ...n,
        id: `not-${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => {
        const next = [item, ...prev].slice(0, 30);
        safeWriteJson('portal-notifications-v1', next);
        return next;
      });
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      safeWriteJson('portal-notifications-v1', next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      safeWriteJson('portal-notifications-v1', next);
      return next;
    });
  }, []);

  const signIn = useCallback(
    (
      name: string,
      opts?: { email?: string; phone?: string; provider?: AuthProviderType }
    ) => {
      const cleanName = name.trim() || 'Private Client';
      setSignedInUser(cleanName);
      const nextProfile: UserProfile = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email:
          opts?.email ||
          `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@privateclient.io`,
        phone: opts?.phone || '+1 (310) 555-0194',
        city: 'Los Angeles',
        bio: 'Acquiring architectural residences and investment portfolios.',
        role: 'Buyer',
        authProvider: opts?.provider ?? 'email',
        avatarDataUrl: null,
        joinedAt: new Date().toISOString().slice(0, 10),
        notifications: {
          emailAlerts: true,
          smsUpdates: true,
          priceDropAlerts: true,
          marketingBriefs: false,
        },
      };
      setUserProfile((prev) => {
        const merged = prev
          ? {
              ...prev,
              name: cleanName,
              email: opts?.email || prev.email,
              phone: opts?.phone || prev.phone,
              authProvider: opts?.provider ?? prev.authProvider,
            }
          : nextProfile;
        safeWriteJson('portal-user-profile', merged);
        return merged;
      });
      try {
        window.localStorage.setItem('vespera-user', cleanName);
      } catch {
        // Ignore
      }
    },
    []
  );

  const updateUserProfile = useCallback((patch: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const base: UserProfile = prev ?? {
        id: `usr-${Date.now()}`,
        name: 'Private Client',
        email: 'client@privateoffice.io',
        phone: '+1 (310) 555-0194',
        city: 'New York',
        bio: '',
        role: 'Buyer',
        authProvider: 'email',
        avatarDataUrl: null,
        joinedAt: new Date().toISOString().slice(0, 10),
        notifications: {
          emailAlerts: true,
          smsUpdates: true,
          priceDropAlerts: true,
          marketingBriefs: false,
        },
      };
      const next: UserProfile = {
        ...base,
        ...patch,
        notifications: {
          ...base.notifications,
          ...(patch.notifications ?? {}),
        },
      };
      safeWriteJson('portal-user-profile', next);
      if (patch.name) {
        setSignedInUser(patch.name);
        try {
          window.localStorage.setItem('vespera-user', patch.name);
        } catch {
          // Ignore
        }
      }
      return next;
    });
  }, []);

  const signOut = useCallback(() => {
    setSignedInUser(null);
    try {
      window.localStorage.removeItem('vespera-user');
    } catch {
      // Ignore
    }
  }, []);

  const createBooking = useCallback(
    (
      input: Omit<BookingOrder, 'id' | 'bookingCode' | 'createdAt' | 'timeline'>
    ): BookingOrder => {
      const now = new Date().toISOString();
      const bookingCode = generateBookingCode(Date.now());
      const created: BookingOrder = {
        ...input,
        id: `bk-${Date.now()}`,
        bookingCode,
        createdAt: now,
        timeline: [
          {
            id: `tl-1-${Date.now()}`,
            timestamp: now,
            title:
              input.intent === 'token'
                ? 'Priority Token Reservation Confirmed'
                : 'Private Visit Confirmed',
            description:
              input.intent === 'token'
                ? `Escrow token authorized via ${input.paymentSummaryLabel}.`
                : `Confirmed ${input.visitMode} appointment for ${input.visitDate} · ${input.visitTimeSlot}.`,
            status: 'completed',
          },
          {
            id: `tl-2-${Date.now()}`,
            timestamp: now,
            title: `Assigned to ${input.advisorName}`,
            description: 'Confirmation email & SMS dispatch logged.',
            status: 'current',
          },
        ],
      };

      setBookings((prev) => {
        const next = [created, ...prev];
        safeWriteJson('portal-bookings-v1', next);
        return next;
      });

      setDocuments((prev) => {
        const next: UserDocument[] = [
          {
            id: `doc-${Date.now()}`,
            title: `${
              input.intent === 'token' ? 'Token Receipt' : 'Visit Pass'
            } (${bookingCode})`,
            category: 'Booking Receipt',
            fileName: `${bookingCode}-Confirmation.pdf`,
            fileSizeLabel: '380 KB',
            uploadedAt: now.slice(0, 10),
            status: 'Verified',
            relatedPropertyTitle: input.propertyTitle,
          },
          ...prev,
        ];
        safeWriteJson('portal-documents-v1', next);
        return next;
      });

      addNotification({
        title: `Booking Confirmed · ${bookingCode}`,
        message: `${input.propertyTitle} scheduled for ${input.visitDate} (${input.visitTimeSlot}).`,
        category: 'booking',
        href: '/dashboard?tab=bookings',
      });

      return created;
    },
    [addNotification]
  );

  const rescheduleBooking = useCallback(
    (id: string, newDate: string, newSlot: string) => {
      setBookings((prev) => {
        const next = prev.map((b) =>
          b.id === id ? applyBookingReschedule(b, newDate, newSlot) : b
        );
        safeWriteJson('portal-bookings-v1', next);
        return next;
      });
    },
    []
  );

  const cancelBooking = useCallback((id: string, reason: string) => {
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === id ? applyBookingCancellation(b, reason) : b
      );
      safeWriteJson('portal-bookings-v1', next);
      return next;
    });
  }, []);

  const addDocument = useCallback(
    (doc: Omit<UserDocument, 'id' | 'uploadedAt'>) => {
      const created: UserDocument = {
        ...doc,
        id: `doc-${Date.now()}`,
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      setDocuments((prev) => {
        const next = [created, ...prev];
        safeWriteJson('portal-documents-v1', next);
        return next;
      });
    },
    []
  );

  const deleteDocument = useCallback((id: string) => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== id);
      safeWriteJson('portal-documents-v1', next);
      return next;
    });
  }, []);

  const openChatWidget = useCallback((ctx?: ChatContextTarget) => {
    if (ctx) setActiveChatContext(ctx);
    setChatWidgetOpen(true);
  }, []);

  const closeChatWidget = useCallback(() => {
    setChatWidgetOpen(false);
  }, []);

  const sendChatMessage = useCallback(
    (input: {
      threadId: string | null;
      text: string;
      agentId: string;
      agentName: string;
      agentTitle: string;
      agentInitials: string;
      propertyId?: string;
      propertyTitle?: string;
    }) => {
      const now = new Date().toISOString();
      const userMsg = {
        id: `msg-u-${Date.now()}`,
        sender: 'user' as const,
        text: input.text,
        timestamp: now,
      };
      const targetThreadId = input.threadId ?? `chat-${input.agentId}-${Date.now()}`;

      setChatThreads((prev) => {
        const exists = prev.some((t) => t.id === targetThreadId);
        const next = exists
          ? prev.map((t) =>
              t.id === targetThreadId
                ? {
                    ...t,
                    updatedAt: now,
                    messages: [...t.messages, userMsg],
                  }
                : t
            )
          : [
              {
                id: targetThreadId,
                agentId: input.agentId,
                agentName: input.agentName,
                agentTitle: input.agentTitle,
                agentInitials: input.agentInitials,
                propertyId: input.propertyId,
                propertyTitle: input.propertyTitle,
                updatedAt: now,
                unread: false,
                messages: [userMsg],
              },
              ...prev,
            ];
        safeWriteJson('portal-chat-threads-v1', next);
        return next;
      });

      // Simulated contextual advisor reply
      window.setTimeout(() => {
        const replyText = buildAdvisorAutoReply(
          input.text,
          input.agentName,
          input.propertyTitle
        );
        const replyMsg = {
          id: `msg-a-${Date.now()}`,
          sender: 'agent' as const,
          text: replyText,
          timestamp: new Date().toISOString(),
        };
        setChatThreads((prev) => {
          const next = prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  updatedAt: replyMsg.timestamp,
                  messages: [...t.messages, replyMsg],
                }
              : t
          );
          safeWriteJson('portal-chat-threads-v1', next);
          return next;
        });
      }, 650);
    },
    []
  );

  const addUserListing = useCallback(
    (
      listing: Omit<UserListedProperty, 'id' | 'createdAt' | 'status'>
    ): UserListedProperty => {
      const created: UserListedProperty = {
        ...listing,
        id: `ulist-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Under Review',
      };
      setUserListings((prev) => {
        const next = [created, ...prev];
        safeWriteJson('portal-user-listings-v1', next);
        return next;
      });
      addNotification({
        title: 'Property Submission Received',
        message: `${listing.title} has been queued for architectural verification.`,
        category: 'listing',
        href: '/dashboard?tab=listings',
      });
      return created;
    },
    [addNotification]
  );

  const updateUserListingStatus = useCallback(
    (id: string, status: UserListedProperty['status']) => {
      setUserListings((prev) => {
        const next = prev.map((u) => (u.id === id ? { ...u, status } : u));
        safeWriteJson('portal-user-listings-v1', next);
        return next;
      });
    },
    []
  );

  const deleteUserListing = useCallback((id: string) => {
    setUserListings((prev) => {
      const next = prev.filter((u) => u.id !== id);
      safeWriteJson('portal-user-listings-v1', next);
      return next;
    });
  }, []);

  const value = useMemo<PortalStoreValue>(
    () => ({
      isDark,
      toggleTheme,
      marketId,
      market,
      setMarketId,
      currency,
      setCurrency,
      areaUnit,
      setAreaUnit,
      toggleAreaUnit,
      language,
      setLanguage,
      suggestedMarketId,
      acceptSuggestedMarket,
      dismissSuggestedMarket,
      branding,
      updateBranding,
      resetBranding,
      integrations,
      updateIntegrations,
      cookiePrefs,
      updateCookiePrefs,
      cookieModalOpen,
      openCookieModal: () => setCookieModalOpen(true),
      closeCookieModal: () => setCookieModalOpen(false),
      ccpaModalOpen,
      openCcpaModal: () => setCcpaModalOpen(true),
      closeCcpaModal: () => setCcpaModalOpen(false),
      savedIds,
      toggleSave,
      compareIds,
      toggleCompare,
      removeCompare,
      clearCompare,
      compareNotice,
      dismissCompareNotice,
      savedSearches,
      addSavedSearch,
      deleteSavedSearch,
      updateSavedSearchAlert,
      savedCalculations,
      addSavedCalculation,
      deleteSavedCalculation,
      loanEnquiries,
      addLoanEnquiry,
      updateLoanEnquiryStatus,
      viewingBookings,
      addViewingBooking,
      rescheduleViewingBooking,
      cancelViewingBooking,
      toasts,
      addToast,
      dismissToast,
      signedInUser,
      userProfile,
      signIn,
      updateUserProfile,
      signOut,
      bookings,
      createBooking,
      rescheduleBooking,
      cancelBooking,
      documents,
      addDocument,
      deleteDocument,
      notifications,
      unreadNotificationCount,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
      chatThreads,
      chatWidgetOpen,
      activeChatContext,
      openChatWidget,
      closeChatWidget,
      sendChatMessage,
      userListings,
      addUserListing,
      updateUserListingStatus,
      deleteUserListing,
      loanModalPrefill,
      openLoanModal: (prefill) => setLoanModalPrefill(prefill),
      closeLoanModal: () => setLoanModalPrefill(null),
      authModalOpen,
      openAuthModal: () => setAuthModalOpen(true),
      closeAuthModal: () => setAuthModalOpen(false),
      listPropertyModalOpen,
      openListPropertyModal: () => setListPropertyModalOpen(true),
      closeListPropertyModal: () => setListPropertyModalOpen(false),
    }),
    [
      isDark,
      toggleTheme,
      marketId,
      market,
      setMarketId,
      currency,
      setCurrency,
      areaUnit,
      setAreaUnit,
      toggleAreaUnit,
      language,
      setLanguage,
      suggestedMarketId,
      acceptSuggestedMarket,
      dismissSuggestedMarket,
      branding,
      updateBranding,
      resetBranding,
      integrations,
      updateIntegrations,
      cookiePrefs,
      updateCookiePrefs,
      cookieModalOpen,
      ccpaModalOpen,
      savedIds,
      toggleSave,
      compareIds,
      toggleCompare,
      removeCompare,
      clearCompare,
      compareNotice,
      dismissCompareNotice,
      savedSearches,
      addSavedSearch,
      deleteSavedSearch,
      updateSavedSearchAlert,
      savedCalculations,
      addSavedCalculation,
      deleteSavedCalculation,
      loanEnquiries,
      addLoanEnquiry,
      updateLoanEnquiryStatus,
      viewingBookings,
      addViewingBooking,
      rescheduleViewingBooking,
      cancelViewingBooking,
      toasts,
      addToast,
      dismissToast,
      signedInUser,
      userProfile,
      signIn,
      updateUserProfile,
      signOut,
      bookings,
      createBooking,
      rescheduleBooking,
      cancelBooking,
      documents,
      addDocument,
      deleteDocument,
      notifications,
      unreadNotificationCount,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
      chatThreads,
      chatWidgetOpen,
      activeChatContext,
      openChatWidget,
      closeChatWidget,
      sendChatMessage,
      userListings,
      addUserListing,
      updateUserListingStatus,
      deleteUserListing,
      loanModalPrefill,
      authModalOpen,
      listPropertyModalOpen,
    ]
  );

  return (
    <I18nextProvider i18n={i18n}>
      <PortalStoreContext.Provider value={value}>
        {gmpQuotaExceeded && (
          <div
            role="status"
            className="fixed top-0 inset-x-0 z-[100] bg-[#E8A34F] text-[#0B2B2B] border-b border-[#0B2B2B]/20 px-4 py-2 text-xs sm:text-sm font-medium shadow-md"
          >
            <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Google Maps API quota limit reached for this demo key. Interactive map layers may be paused.{' '}
                  <a
                    href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold inline-flex items-center gap-1 hover:text-[#123C3A]"
                  >
                    Resolve quota limits
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setGmpQuotaExceeded(false)}
                aria-label="Dismiss Google Maps quota notice"
                className="p-1 rounded-md hover:bg-[#0B2B2B]/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {children}
      </PortalStoreContext.Provider>
    </I18nextProvider>
  );
}

export function usePortalStore(): PortalStoreValue {
  const ctx = useContext(PortalStoreContext);
  if (!ctx) {
    throw new Error('usePortalStore must be used inside PortalStoreProvider');
  }
  return ctx;
}
