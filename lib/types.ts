import type {
  AreaUnit,
  MarketId,
  SupportedCurrency,
  SupportedLanguage,
} from '@/config/markets';

export type ListingMode = 'buy' | 'rent';

export type PropertyCategory =
  | 'Apartment'
  | 'Villa'
  | 'House'
  | 'Plot'
  | 'Commercial'
  | 'Penthouse';

export type FurnishingStatus = 'Furnished' | 'Semi-Furnished' | 'Unfurnished';

export type PossessionStatus =
  | 'Ready to Move'
  | 'Under Construction'
  | 'New Launch';

export type PostedByType = 'Owner' | 'Developer' | 'Verified Advisor';

export type UkTenure = 'Freehold' | 'Leasehold' | 'Share of Freehold';
export type EpcRating = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type CouncilTaxBand = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export type EuEnergyLabel = 'A++' | 'A+' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface OpenHouseSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  host: string;
}

export interface PropertyMarketDetails {
  marketId: MarketId;
  // US & Canada
  mlsNumber?: string;
  hoaOrCondoFeeMonthlyUsd?: number;
  lotSizeSqft?: number;
  schoolDistrict?: string;
  openHouses?: OpenHouseSlot[];
  landTransferNote?: string;
  // UK
  tenure?: UkTenure;
  epcRating?: EpcRating;
  councilTaxBand?: CouncilTaxBand;
  chainFree?: boolean;
  newBuild?: boolean;
  sharedOwnership?: boolean;
  // Australia
  auctionDate?: string;
  strataFeeQuarterlyUsd?: number;
  isSold?: boolean;
  soldPriceUsd?: number;
  soldDate?: string;
  // Europe
  energyLabel?: EuEnergyLabel;
  cadastralRef?: string;
  agentFeePercent?: number;
}

export type VirtualTourRoomId =
  | 'living-room'
  | 'master-bedroom'
  | 'kitchen'
  | 'washroom'
  | 'balcony';

export interface VirtualTourRoom {
  id: VirtualTourRoomId;
  label: 'Living Room' | 'Master Bedroom' | 'Kitchen' | 'Washroom' | 'Balcony';
  /** Clear swappable field: provide any equirectangular 2:1 JPG/PNG URL or null for graceful fallback */
  panoramaUrl: string | null;
  caption: string;
  defaultYaw?: number;
  dimensions?: string;
}

export interface GalleryPhoto {
  url: string;
  caption: string;
  category: string;
}

export interface FloorPlanRoomSpec {
  name: string;
  dimensions: string;
  level: string;
}

export interface VideoTourChapter {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  summary: string;
}

export interface Property {
  id: string;
  title: string;
  subtitle: string;
  mode: ListingMode;
  category: PropertyCategory;
  city: string;
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  price: number;
  pricePeriod?: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  yearBuilt: number;
  furnishing: FurnishingStatus;
  parking: number;
  possessionStatus: PossessionStatus;
  postedBy: PostedByType;
  verified: boolean;
  amenities: string[];
  featured: boolean;
  heroSpotlight?: boolean;
  architect: string;
  image: string;
  gallery: GalleryPhoto[];
  floorPlanImage: string;
  floorPlanSpecs: FloorPlanRoomSpec[];
  videoTour: {
    duration: string;
    narrator: string;
    chapters: VideoTourChapter[];
  };
  virtualTourRooms: VirtualTourRoom[];
  highlights: string[];
  description: string;
  agentId: string;
  marketDetails: PropertyMarketDetails;
}

export interface SearchFilters {
  mode: ListingMode;
  location: string;
  category: PropertyCategory | 'All';
  budget: string;
  bedrooms: string;
}

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'area-desc'
  | 'newest';

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface ListingFilters {
  mode: ListingMode;
  types: PropertyCategory[];
  location: string;
  priceMin: number;
  priceMax: number;
  minBedrooms: number;
  minBathrooms: number;
  areaMin: number;
  areaMax: number;
  furnishing: FurnishingStatus | 'All';
  minParking: number;
  amenities: string[];
  possessionStatus: PossessionStatus | 'All';
  postedBy: PostedByType | 'All';
  verifiedOnly: boolean;
  maxMonthlyEmiUsd: number | null;
  mapBounds: MapBounds | null;
  // International market-specific filters
  marketScope: 'active' | 'all';
  activeMarketId?: MarketId;
  // US / CA
  maxHoaMonthlyUsd?: number | null;
  openHouseOnly?: boolean;
  mlsQuery?: string;
  // UK
  tenure?: UkTenure | 'All';
  minEpcRating?: EpcRating | 'All';
  councilTaxBand?: CouncilTaxBand | 'All';
  chainFreeOnly?: boolean;
  newBuildOnly?: boolean;
  sharedOwnershipOnly?: boolean;
  // AU
  auctionOnly?: boolean;
  includeSold?: boolean;
  // EU
  minEnergyLabel?: EuEnergyLabel | 'All';
}

export type AlertFrequency = 'instant' | 'daily' | 'weekly' | 'paused';

export interface SavedSearch {
  id: string;
  name: string;
  createdAt: string;
  filters: Omit<ListingFilters, 'mapBounds'>;
  sort: SortOption;
  alertFrequency?: AlertFrequency;
}

export interface SavedCalculation {
  id: string;
  label: string;
  propertyId?: string;
  propertyTitle?: string;
  createdAt: string;
  currency: SupportedCurrency;
  marketId?: MarketId;
  propertyPriceUsd: number;
  downPaymentPercent: number;
  annualInterestRate: number;
  tenureMonths: number;
  monthlyEmiUsd: number;
  totalInterestUsd: number;
}

export type LoanLeadStatus = 'New' | 'Under Review' | 'Pre-Approved' | 'Contacted';

export interface LoanEnquiry {
  id: string;
  createdAt: string;
  bankName: string;
  interestRate: number;
  propertyId?: string;
  propertyTitle?: string;
  loanAmountUsd: number;
  monthlyEmiUsd: number;
  currency: SupportedCurrency;
  marketId?: MarketId;
  applicantName: string;
  phone: string;
  monthlyIncomeInCurrency: number;
  employmentType: 'Salaried' | 'Self-Employed' | 'Business Owner' | 'Expat / Non-Resident';
  city: string;
  consentAccepted?: boolean;
  status: LoanLeadStatus;
}

export interface ViewingBooking {
  id: string;
  createdAt: string;
  propertyId: string;
  propertyTitle: string;
  marketId: MarketId;
  bookingType: 'open-house' | 'private-viewing';
  slotLabel: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
  consentAccepted: boolean;
  status?: 'Confirmed' | 'Rescheduled' | 'Cancelled';
}

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export type AuthProviderType = 'email' | 'google' | 'otp';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  bio: string;
  role: 'Buyer' | 'Investor' | 'Owner / Seller' | 'Advisor';
  authProvider: AuthProviderType;
  avatarDataUrl: string | null;
  joinedAt: string;
  notifications: {
    emailAlerts: boolean;
    smsUpdates: boolean;
    priceDropAlerts: boolean;
    marketingBriefs: boolean;
  };
}

export type BookingIntentType = 'visit' | 'token';
export type BookingVisitMode = 'in-person' | 'video';
export type BookingPaymentMethod = 'card' | 'upi' | 'netbanking' | 'none';
export type BookingOrderStatus =
  | 'Confirmed'
  | 'Token Paid'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled';

export interface BookingTimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'cancelled';
}

export interface BookingOrder {
  id: string;
  bookingCode: string;
  createdAt: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  propertyImage: string;
  propertyPriceUsd: number;
  marketId: MarketId;
  intent: BookingIntentType;
  visitMode: BookingVisitMode;
  visitDate: string;
  visitTimeSlot: string;
  tokenAmountUsd: number;
  paymentMethod: BookingPaymentMethod;
  paymentReference: string;
  paymentSummaryLabel: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  advisorName: string;
  status: BookingOrderStatus;
  timeline: BookingTimelineEvent[];
}

export interface UserDocument {
  id: string;
  title: string;
  category:
    | 'Booking Receipt'
    | 'Architectural Dossier'
    | 'KYC / Proof of Funds'
    | 'Mortgage Letter'
    | 'Listing Deed';
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string;
  status: 'Verified' | 'Pending Review' | 'Available';
  relatedPropertyTitle?: string;
}

export interface PortalNotification {
  id: string;
  title: string;
  message: string;
  category: 'booking' | 'alert' | 'chat' | 'listing' | 'account';
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface AgentChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
}

export interface AgentEnquiryThread {
  id: string;
  agentId: string;
  agentName: string;
  agentTitle: string;
  agentInitials: string;
  propertyId?: string;
  propertyTitle?: string;
  updatedAt: string;
  unread: boolean;
  messages: AgentChatMessage[];
}

export interface UserListedProperty {
  id: string;
  createdAt: string;
  title: string;
  mode: ListingMode;
  category: PropertyCategory;
  city: string;
  neighborhood: string;
  address: string;
  priceUsd: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  furnishing: FurnishingStatus;
  possessionStatus: PossessionStatus;
  amenities: string[];
  description: string;
  photoUrls: string[];
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  status: 'Under Review' | 'Published' | 'Paused';
}

export type FontPresetId =
  | 'editorial-classic'
  | 'modern-gallery'
  | 'architectural-serif'
  | 'clean-sans';

export interface BrandingSettings {
  agencyName: string;
  legalEntityName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroMediaType: 'image' | 'video';
  heroMediaUrl: string;
  logoDataUrl: string | null;
  primaryDark: string;
  surfaceDark: string;
  canvasLight: string;
  accentColor: string;
  highlightColor: string;
  fontPreset: FontPresetId;
  contactPhone: string;
  contactEmail: string;
  headquartersAddress: string;
  licenseNumber: string;
  brokerageDisclosure: string;
  privacyEmail: string;
  socialLinks: {
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
  };
}

export type DataAdapterType = 'mock-json' | 'reso-mls' | 'supabase-postgres' | 'rest-api';

export interface IntegrationSettings {
  activeDataAdapter: DataAdapterType;
  mlsIdx: {
    enabled: boolean;
    provider: 'RESO Web API' | 'Bridge Interactive' | 'Spark API' | 'CREA DDF';
    endpointUrl: string;
    apiKeyMasked: string;
    syncIntervalMinutes: number;
    lastTestedAt?: string;
  };
  supabasePostgres: {
    enabled: boolean;
    projectUrl: string;
    tableName: string;
  };
  restApi: {
    enabled: boolean;
    baseUrl: string;
    authHeaderName: string;
  };
  googleMaps: {
    enabled: boolean;
    mapId: string;
    placesEnabled: boolean;
    streetViewEnabled: boolean;
  };
  googleAnalytics: {
    enabled: boolean;
    measurementId: string;
  };
  crmWebhook: {
    enabled: boolean;
    provider: 'HubSpot' | 'Salesforce' | 'Follow Up Boss' | 'Custom Webhook';
    webhookUrl: string;
  };
  emailProvider: {
    enabled: boolean;
    provider: 'Resend' | 'SendGrid' | 'Postmark' | 'Amazon SES';
    fromAddress: string;
  };
  stripe: {
    enabled: boolean;
    mode: 'test' | 'live';
    publishableKeyMasked: string;
  };
}

export interface CookiePreferences {
  decided: boolean;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  ccpaDoNotSell: boolean;
  updatedAt?: string;
}

export interface CategoryMeta {
  type: PropertyCategory;
  title: string;
  tagline: string;
  image: string;
  startingLabel: string;
}

export interface CityMeta {
  name: string;
  region: string;
  avgPerSqft: string;
  description: string;
  image: string;
}

export interface HeroStat {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

export interface WhyChooseItem {
  id: string;
  number: string;
  title: string;
  metric: string;
  description: string;
  span: 'wide' | 'standard';
}

export interface ProcessStep {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface NewLaunch {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  architect: string;
  completion: string;
  startingPrice: number;
  residencesTotal: number;
  residencesAvailable: number;
  image: string;
  summary: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  city: string;
  acquisition: string;
}

export interface PartnerLogo {
  id: string;
  name: string;
  specialty: string;
}

export interface AgentProfile {
  id: string;
  name: string;
  title: string;
  city: string;
  volumeSold: string;
  experienceYears: number;
  languages: string[];
  specialization: string;
  bio: string;
  image?: string;
  initials: string;
  featured: boolean;
}

export interface JournalArticle {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  author: string;
  image: string;
  body: string[];
}

export interface PortalData {
  properties: Property[];
  categories: CategoryMeta[];
  cities: CityMeta[];
  stats: HeroStat[];
  whyChooseUs: WhyChooseItem[];
  howItWorks: ProcessStep[];
  newLaunches: NewLaunch[];
  testimonials: Testimonial[];
  partners: PartnerLogo[];
  agents: AgentProfile[];
  articles: JournalArticle[];
}

export type { AreaUnit, MarketId, SupportedCurrency, SupportedLanguage };
