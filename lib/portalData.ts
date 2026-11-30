import type {
  FloorPlanRoomSpec,
  GalleryPhoto,
  OpenHouseSlot,
  PortalData,
  Property,
  PropertyMarketDetails,
  VideoTourChapter,
  VirtualTourRoom,
} from './types';
import rawPortalData from '../data/portal-data.json';

const DEFAULT_FLOOR_SPECS: FloorPlanRoomSpec[] = [
  { name: 'Living Salon', dimensions: '9.0m × 7.0m', level: 'Main Level' },
  { name: 'Master Suite', dimensions: '6.5m × 5.5m', level: 'Main Level' },
  { name: 'Chef Kitchen', dimensions: '5.0m × 6.0m', level: 'Main Level' },
  { name: 'Travertine Terrace', dimensions: '10.0m × 15.0m', level: 'Exterior' },
  { name: 'Infinity Pool', dimensions: '12.0m × 5.0m', level: 'Exterior' },
];

function buildDefaultVirtualRooms(propertyId: string): VirtualTourRoom[] {
  const hasWashroomPano = propertyId.length % 2 === 1;
  return [
    {
      id: 'living-room',
      label: 'Living Room',
      panoramaUrl: '/images/pano-living-room.jpg',
      caption: 'Double-aspect limestone salon with travertine hearth and horizon glazing',
      defaultYaw: 0,
      dimensions: '9.0m × 7.0m',
    },
    {
      id: 'master-bedroom',
      label: 'Master Bedroom',
      panoramaUrl: '/images/pano-master-bedroom.jpg',
      caption: 'Primary suite with tailored white oak millwork and sunset loggia access',
      defaultYaw: 0.25,
      dimensions: '6.5m × 5.5m',
    },
    {
      id: 'kitchen',
      label: 'Kitchen',
      panoramaUrl: '/images/pano-kitchen-balcony.jpg',
      caption: 'Monolithic veined travertine island with fluted smoked oak cabinetry',
      defaultYaw: -0.2,
      dimensions: '5.0m × 6.0m',
    },
    {
      id: 'washroom',
      label: 'Washroom',
      panoramaUrl: hasWashroomPano ? '/images/pano-master-bedroom.jpg' : null,
      caption: 'Spa-grade Roman travertine bath suite with soaking tub and steam shower',
      defaultYaw: 0.4,
      dimensions: '4.5m × 4.0m',
    },
    {
      id: 'balcony',
      label: 'Balcony',
      panoramaUrl: '/images/pano-kitchen-balcony.jpg',
      caption: 'Cantilevered stone veranda with native olive planters and twilight views',
      defaultYaw: 0.65,
      dimensions: '10.0m × 4.2m',
    },
  ];
}

function buildDefaultGallery(image: string, title: string): GalleryPhoto[] {
  const pool: GalleryPhoto[] = [
    { url: image, caption: `${title} — Primary architectural elevation`, category: 'Exterior' },
    { url: '/images/pano-living-room.jpg', caption: 'Main living salon & limestone hearth', category: 'Living' },
    { url: '/images/pano-master-bedroom.jpg', caption: 'Primary suite opening to private terrace', category: 'Bedroom' },
    { url: '/images/pano-kitchen-balcony.jpg', caption: 'Monolithic travertine chef kitchen & veranda', category: 'Kitchen' },
    { url: '/images/penthouse-rooftop-terrace.jpg', caption: 'Twilight terrace & sunken fire lounge', category: 'Terrace' },
    { url: '/images/penthouse-skyline-interior.jpg', caption: 'Evening dining & gallery salon', category: 'Interior' },
  ];
  const seen = new Set<string>();
  return pool.filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });
}

function buildDefaultVideoChapters(image: string): VideoTourChapter[] {
  return [
    {
      id: 'ch-arrival',
      title: '01 · Arrival & Architectural Envelope',
      duration: '0:48',
      thumbnail: image,
      summary: 'Approach through private stone entry court, facade materiality, and solar orientation.',
    },
    {
      id: 'ch-salon',
      title: '02 · Living Salon & Culinary Core',
      duration: '1:24',
      thumbnail: '/images/pano-living-room.jpg',
      summary: 'Continuous sightlines from the travertine hearth through pocket glazing to the horizon.',
    },
    {
      id: 'ch-suites',
      title: '03 · Private Suites & Dusk Terrace',
      duration: '1:12',
      thumbnail: '/images/pano-master-bedroom.jpg',
      summary: 'Master bedroom acoustic sanctuary, spa bath detailing, and outdoor twilight lounge.',
    },
  ];
}

function buildUsOpenHouses(seedIdx: number): OpenHouseSlot[] {
  if (seedIdx % 3 === 2) return [];
  return [
    {
      id: `oh-${seedIdx}-sat`,
      date: 'Sat, Dec 6',
      startTime: '1:00 PM',
      endTime: '4:00 PM',
      host: 'Senior Listing Advisor',
    },
    {
      id: `oh-${seedIdx}-sun`,
      date: 'Sun, Dec 7',
      startTime: '11:30 AM',
      endTime: '2:30 PM',
      host: 'Private Client Desk',
    },
  ];
}

const US_SCHOOL_DISTRICTS: Record<string, string> = {
  Malibu: 'Santa Monica–Malibu Unified (9/10)',
  'New York': 'NYC Community School District 2 (10/10)',
  Miami: 'Coconut Grove Elementary · Coral Gables High',
  Aspen: 'Aspen School District 1 (9/10)',
  'San Francisco': 'Pacific Heights · SFUSD Zone 1',
  Austin: 'Eanes Independent School District (10/10)',
};

function buildUsMarketDetails(
  p: RawProperty,
  index: number
): PropertyMarketDetails {
  const mlsPrefix =
    p.city === 'New York'
      ? 'REBNY'
      : p.city === 'Malibu' || p.city === 'San Francisco'
        ? 'CRMLS'
        : p.city === 'Miami'
          ? 'MIAMI'
          : 'MLS';
  const mlsNumber = `${mlsPrefix}-${248910 + index * 137}`;
  const hoaMonthly =
    p.category === 'Apartment' || p.category === 'Penthouse'
      ? 1450 + index * 120
      : p.category === 'Commercial'
        ? 980
        : 420 + (index % 3) * 180;
  const lotSizeSqft =
    p.category === 'Villa' || p.category === 'House' || p.category === 'Plot'
      ? Math.round(p.sqft * 2.4)
      : undefined;

  return {
    marketId: 'US',
    mlsNumber,
    hoaOrCondoFeeMonthlyUsd: hoaMonthly,
    lotSizeSqft,
    schoolDistrict: US_SCHOOL_DISTRICTS[p.city] ?? 'Unified Metropolitan District',
    openHouses: buildUsOpenHouses(index),
  };
}

interface RawProperty extends Partial<Property> {
  id: string;
  title: string;
  subtitle: string;
  mode: Property['mode'];
  category: Property['category'];
  city: string;
  neighborhood: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  yearBuilt: number;
  featured: boolean;
  architect: string;
  image: string;
  highlights: string[];
  description: string;
  agentId: string;
  address: string;
  lat: number;
  lng: number;
  furnishing: Property['furnishing'];
  parking: number;
  possessionStatus: Property['possessionStatus'];
  postedBy: Property['postedBy'];
  verified: boolean;
  amenities: string[];
}

/**
 * Curated international flagship properties across Canada, UK, Australia, and EU (DE, FR, ES, IT, NL)
 * so every market profile delivers rich local listings with authentic regional data fields.
 */
const INTERNATIONAL_RAW_PROPERTIES: Array<RawProperty & { marketDetails: PropertyMarketDetails }> = [
  // CANADA
  {
    id: 'prop-ca-yorkville-penthouse',
    title: 'The Yorkville Limestone Crown',
    subtitle: 'Full-floor corner penthouse overlooking Rosedale Valley & Toronto skyline',
    mode: 'buy',
    category: 'Penthouse',
    city: 'Toronto',
    neighborhood: 'Yorkville',
    address: '118 Hazelton Ave, PH2, Toronto, ON M5R 2E4',
    lat: 43.6736,
    lng: -79.3941,
    price: 4_850_000,
    bedrooms: 3,
    bathrooms: 4,
    sqft: 3_680,
    yearBuilt: 2024,
    furnishing: 'Furnished',
    parking: 3,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Private Elevator', '24/7 Concierge', 'Wine Vault', 'Private Terrace', 'EV Charging'],
    featured: true,
    architect: 'KPMB Architects',
    image: '/images/penthouse-rooftop-terrace.jpg',
    highlights: ['Direct private elevator foyer', 'Heated limestone wrap-around terrace', 'Triple-pane architectural curtain wall'],
    description:
      'Elevated above Yorkville’s gallery corridor, this full-floor penthouse combines Canadian white oak millwork, heated Indiana limestone, and unobstructed southern skyline panoramas.',
    agentId: 'agent-elena',
    marketDetails: {
      marketId: 'CA',
      mlsNumber: 'TRREB-C9481022',
      hoaOrCondoFeeMonthlyUsd: 1620,
      schoolDistrict: 'Toronto District School Board · Jesse Ketchum',
      landTransferNote: 'Subject to Ontario Provincial + City of Toronto Municipal Land Transfer Tax.',
      openHouses: [
        { id: 'oh-ca-1', date: 'Sat, Dec 6', startTime: '2:00 PM', endTime: '4:00 PM', host: 'Toronto Private Desk' },
      ],
    },
  },
  {
    id: 'prop-ca-westvan-ocean',
    title: 'Caulfeild Cedar & Glass House',
    subtitle: 'Pacific coastal modernist residence framed by old-growth evergreens',
    mode: 'buy',
    category: 'House',
    city: 'Vancouver',
    neighborhood: 'West Vancouver',
    address: '4720 Pilot House Rd, West Vancouver, BC V7W 1J3',
    lat: 49.3389,
    lng: -123.2554,
    price: 3_920_000,
    bedrooms: 4,
    bathrooms: 5,
    sqft: 4_410,
    yearBuilt: 2023,
    furnishing: 'Semi-Furnished',
    parking: 3,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Infinity Pool', 'Smart Home', 'Wellness Spa', 'EV Charging'],
    featured: false,
    architect: 'McLeod Bovell Modern Houses',
    image: '/images/architectural-forest-house.jpg',
    highlights: ['Board-formed concrete & Western red cedar', 'Geothermal radiant heating', 'Panoramic Howe Sound views'],
    description:
      'Anchored into coastal granite on a private wooded parcel, this West Coast modernist house pairs sculptural cedar soffits with floor-to-ceiling glazing facing Vancouver Island.',
    agentId: 'agent-marcus',
    marketDetails: {
      marketId: 'CA',
      mlsNumber: 'GVR-R2940118',
      hoaOrCondoFeeMonthlyUsd: 0,
      lotSizeSqft: 14_800,
      landTransferNote: 'British Columbia Property Transfer Tax applies (tiered brackets).',
      openHouses: [
        { id: 'oh-ca-2', date: 'Sun, Dec 7', startTime: '1:00 PM', endTime: '3:30 PM', host: 'Vancouver Private Desk' },
      ],
    },
  },
  {
    id: 'prop-ca-toronto-lease',
    title: 'King West Architectural Loft',
    subtitle: 'Timber-beam heritage residence with private landscaped terrace',
    mode: 'rent',
    category: 'Apartment',
    city: 'Toronto',
    neighborhood: 'King West',
    address: '620 King St W, Suite 904, Toronto, ON M5V 1M6',
    lat: 43.6448,
    lng: -79.4009,
    price: 7_400,
    pricePeriod: '/mo',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1_840,
    yearBuilt: 2022,
    furnishing: 'Furnished',
    parking: 1,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['24/7 Concierge', 'Fitness Studio', 'Private Terrace', 'Smart Home'],
    featured: false,
    architect: 'Shim-Sutcliffe',
    image: '/images/penthouse-skyline-interior.jpg',
    highlights: ['11-ft exposed architectural concrete', 'Custom Gaggenau culinary wall', 'Private 420 sq ft cedar deck'],
    description:
      'Turnkey furnished architectural loft in Toronto’s design district featuring museum-grade lighting and hotel-style concierge services.',
    agentId: 'agent-elena',
    marketDetails: {
      marketId: 'CA',
      mlsNumber: 'TRREB-C9512840',
      hoaOrCondoFeeMonthlyUsd: 0,
      openHouses: [],
    },
  },

  // UNITED KINGDOM
  {
    id: 'prop-uk-belgravia-townhouse',
    title: 'Wilton Crescent Freehold Townhouse',
    subtitle: 'Grade II listed Belgravia residence with private south-facing garden & lift',
    mode: 'buy',
    category: 'House',
    city: 'London',
    neighborhood: 'Belgravia',
    address: '24 Wilton Crescent, Belgravia, London SW1X 8RN',
    lat: 51.5008,
    lng: -0.1559,
    price: 9_800_000,
    bedrooms: 5,
    bathrooms: 5,
    sqft: 5_240,
    yearBuilt: 2023,
    furnishing: 'Semi-Furnished',
    parking: 2,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Private Elevator', 'Wellness Spa', 'Wine Vault', 'Smart Home', 'Private Terrace'],
    featured: true,
    architect: 'David Chipperfield & Local Heritage Restoration',
    image: '/images/hero-luxury-residence.jpg',
    highlights: ['Rare Prime Central London Freehold', 'Chain-free turnkey completion', 'Subterranean spa & 12m lap pool'],
    description:
      'Meticulously reimagined behind a classic stucco Regency facade, offering soaring first-floor drawing rooms, bespoke Portland stone joinery, and a serene south-facing walled garden.',
    agentId: 'agent-julian',
    marketDetails: {
      marketId: 'UK',
      mlsNumber: 'UK-BEL-88412',
      tenure: 'Freehold',
      epcRating: 'B',
      councilTaxBand: 'H',
      chainFree: true,
      newBuild: false,
      sharedOwnership: false,
      openHouses: [
        { id: 'oh-uk-1', date: 'Sat, Dec 6', startTime: '11:00 AM', endTime: '2:00 PM', host: 'Mayfair & Belgravia Desk' },
      ],
    },
  },
  {
    id: 'prop-uk-marylebone-newbuild',
    title: 'The Chiltern Courtyard Residences',
    subtitle: 'New-build Portland stone lateral apartment with concierge & private winter garden',
    mode: 'buy',
    category: 'Apartment',
    city: 'London',
    neighborhood: 'Marylebone',
    address: '82 Chiltern Street, Marylebone, London W1U 6NF',
    lat: 51.5194,
    lng: -0.1552,
    price: 2_650_000,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2_120,
    yearBuilt: 2025,
    furnishing: 'Unfurnished',
    parking: 1,
    possessionStatus: 'New Launch',
    postedBy: 'Developer',
    verified: true,
    amenities: ['24/7 Concierge', 'Fitness Studio', 'EV Charging', 'Smart Home'],
    featured: false,
    architect: 'Squire & Partners',
    image: '/images/luxury-tower-launch.jpg',
    highlights: ['EPC Rating A — low-carbon heat pump', '999-year Share of Freehold', 'Chain-free developer release'],
    description:
      'Boutique Marylebone village residences pairing handmade Petersen brick, triple-glazed bronze casements, and 24-hour harrods-trained concierge.',
    agentId: 'agent-julian',
    marketDetails: {
      marketId: 'UK',
      mlsNumber: 'UK-MAR-44109',
      tenure: 'Share of Freehold',
      epcRating: 'A',
      councilTaxBand: 'G',
      chainFree: true,
      newBuild: true,
      sharedOwnership: false,
      hoaOrCondoFeeMonthlyUsd: 680,
      openHouses: [
        { id: 'oh-uk-2', date: 'Sun, Dec 7', startTime: '10:30 AM', endTime: '1:30 PM', host: 'London New Homes Desk' },
      ],
    },
  },
  {
    id: 'prop-uk-kensington-lease',
    title: 'Holland Park Garden Mews',
    subtitle: 'Architectural mews residence available for long-term London tenancy',
    mode: 'rent',
    category: 'House',
    city: 'London',
    neighborhood: 'Holland Park',
    address: '14 Holland Park Mews, London W11 3SX',
    lat: 51.5048,
    lng: -0.2054,
    price: 11_200,
    pricePeriod: '/mo',
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2_380,
    yearBuilt: 2021,
    furnishing: 'Furnished',
    parking: 1,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Smart Home', 'Private Terrace', 'EV Charging'],
    featured: false,
    architect: 'John Pawson Studio',
    image: '/images/villa-modern-coastal.jpg',
    highlights: ['Quiet cobbled mews', 'EPC Rating B', 'Private roof garden'],
    description:
      'Serene minimalist London mews house bathed in natural skylight, moments from Holland Park woodland and Kensington High Street.',
    agentId: 'agent-julian',
    marketDetails: {
      marketId: 'UK',
      mlsNumber: 'UK-HOL-29104',
      tenure: 'Leasehold',
      epcRating: 'B',
      councilTaxBand: 'G',
      chainFree: true,
    },
  },

  // AUSTRALIA
  {
    id: 'prop-au-vaucluse-harbour',
    title: 'Vaucluse Sandstone Harbour Villa',
    subtitle: 'Sculptural coastal residence overlooking Sydney Harbour Bridge & Heads',
    mode: 'buy',
    category: 'Villa',
    city: 'Sydney',
    neighborhood: 'Vaucluse',
    address: '19 Coolong Road, Vaucluse NSW 2030',
    lat: -33.8548,
    lng: 151.2738,
    price: 7_450_000,
    bedrooms: 5,
    bathrooms: 5,
    sqft: 5_810,
    yearBuilt: 2024,
    furnishing: 'Unfurnished',
    parking: 4,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Infinity Pool', 'Private Elevator', 'Wine Vault', 'Solar Microgrid', 'Smart Home'],
    featured: true,
    architect: 'Smart Design Studio',
    image: '/images/villa-modern-coastal.jpg',
    highlights: ['890 m² level harbourfront land parcel', 'Heated saltwater infinity lap pool', 'Auction on-site Saturday 14 Dec'],
    description:
      'Carved from local Sydney sandstone and off-form concrete, this Vaucluse family sanctuary opens seamlessly to terraced coastal gardens and uninterrupted harbour panoramas.',
    agentId: 'agent-marcus',
    marketDetails: {
      marketId: 'AU',
      mlsNumber: 'AU-NSW-90124',
      lotSizeSqft: 9_580,
      auctionDate: 'Sat, 14 Dec · 11:00 AM AEDT (On-Site)',
      strataFeeQuarterlyUsd: 0,
      isSold: false,
      openHouses: [
        { id: 'oh-au-1', date: 'Thu, Dec 4', startTime: '5:00 PM', endTime: '5:45 PM', host: 'Eastern Suburbs Desk' },
        { id: 'oh-au-2', date: 'Sat, Dec 6', startTime: '11:00 AM', endTime: '11:45 AM', host: 'Eastern Suburbs Desk' },
      ],
    },
  },
  {
    id: 'prop-au-toorak-sold',
    title: 'Toorak Botanical Courtyard House',
    subtitle: 'Recent landmark private auction result in Melbourne’s premier enclave',
    mode: 'buy',
    category: 'House',
    city: 'Melbourne',
    neighborhood: 'Toorak',
    address: '8 St Georges Court, Toorak VIC 3142',
    lat: -37.8419,
    lng: 145.0163,
    price: 4_620_000,
    bedrooms: 4,
    bathrooms: 4,
    sqft: 4_740,
    yearBuilt: 2022,
    furnishing: 'Unfurnished',
    parking: 3,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Infinity Pool', 'Wine Vault', 'Fitness Studio', 'EV Charging'],
    featured: false,
    architect: 'Powell & Glenn',
    image: '/images/architectural-forest-house.jpg',
    highlights: ['Sold under the hammer (recent comparable)', '760 m² North-facing botanical garden', 'Basement 4-car gallery'],
    description:
      'Verified recent auction sale showcasing Melbourne architectural demand — designed around an ancient olive courtyard with honed bluestone and bronze glazing.',
    agentId: 'agent-elena',
    marketDetails: {
      marketId: 'AU',
      mlsNumber: 'AU-VIC-77412',
      lotSizeSqft: 8_180,
      strataFeeQuarterlyUsd: 0,
      isSold: true,
      soldPriceUsd: 4_620_000,
      soldDate: '16 Nov 2026',
    },
  },
  {
    id: 'prop-au-bondi-lease',
    title: 'North Bondi Pavilion Apartment',
    subtitle: 'Ocean-view coastal residence with curved travertine balcony',
    mode: 'rent',
    category: 'Apartment',
    city: 'Sydney',
    neighborhood: 'Bondi Beach',
    address: '42 Ramsgate Ave, Apt 6, North Bondi NSW 2026',
    lat: -33.8902,
    lng: 151.2812,
    price: 8_200,
    pricePeriod: '/wk',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1_980,
    yearBuilt: 2024,
    furnishing: 'Furnished',
    parking: 2,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Private Terrace', 'Smart Home', 'EV Charging'],
    featured: false,
    architect: 'MHN Design Union',
    image: '/images/penthouse-rooftop-terrace.jpg',
    highlights: ['Direct coastal breeze & beach views', 'Quarterly strata covered by landlord', 'Walk to Bondi Icebergs'],
    description:
      'Sun-drenched coastal residence steps from North Bondi sand, offered with bespoke Australian timber furniture and dual underground parking.',
    agentId: 'agent-marcus',
    marketDetails: {
      marketId: 'AU',
      mlsNumber: 'AU-NSW-55310',
      strataFeeQuarterlyUsd: 1_450,
      openHouses: [
        { id: 'oh-au-3', date: 'Sat, Dec 6', startTime: '10:00 AM', endTime: '10:30 AM', host: 'Coastal Leasing Desk' },
      ],
    },
  },

  // EUROPE (DE, FR, ES, IT, NL)
  {
    id: 'prop-de-berlin-mitte',
    title: 'Mitte Gallery Penthouse',
    subtitle: 'Passive-house timber & glass duplex above Berlin’s museum quarter',
    mode: 'buy',
    category: 'Penthouse',
    city: 'Berlin',
    neighborhood: 'Mitte',
    address: 'Linienstraße 142, 10115 Berlin, Germany',
    lat: 52.5272,
    lng: 13.3948,
    price: 2_950_000,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2_820,
    yearBuilt: 2024,
    furnishing: 'Semi-Furnished',
    parking: 2,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Private Elevator', 'Private Terrace', 'Solar Microgrid', 'Smart Home'],
    featured: true,
    architect: 'Barkow Leibinger',
    image: '/images/penthouse-skyline-interior.jpg',
    highlights: ['Energieausweis A+ (KfW-40 standard)', '360° Berlin skyline roof deck', 'Underfloor geothermal climate'],
    description:
      'Architectural top-floor sanctuary in Berlin-Mitte combining exposed cross-laminated timber, acoustic lime plaster, and triple-glazed solar facades.',
    agentId: 'agent-julian',
    marketDetails: {
      marketId: 'DE',
      mlsNumber: 'DE-BER-30419',
      energyLabel: 'A+',
      cadastralRef: 'Gemarkung Mitte · Flur 41819 · Blatt 902',
      agentFeePercent: 3.57,
      hoaOrCondoFeeMonthlyUsd: 490,
      openHouses: [
        { id: 'oh-de-1', date: 'Sat, Dec 6', startTime: '14:00', endTime: '16:30', host: 'Berlin Private Desk' },
      ],
    },
  },
  {
    id: 'prop-fr-paris-marais',
    title: 'Hôtel Particulier du Haut-Marais',
    subtitle: 'Restored 17th-century limestone courtyard residence with private garden',
    mode: 'buy',
    category: 'Apartment',
    city: 'Paris',
    neighborhood: 'Le Marais',
    address: '18 Rue de Thorigny, 75003 Paris, France',
    lat: 48.8594,
    lng: 2.3622,
    price: 5_400_000,
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3_340,
    yearBuilt: 2022,
    furnishing: 'Furnished',
    parking: 1,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Wine Vault', 'Smart Home', 'Private Terrace', '24/7 Concierge'],
    featured: true,
    architect: 'Joseph Dirand Architecture',
    image: '/images/hero-luxury-residence.jpg',
    highlights: ['DPE Class B · Low emissions', '3.9m reception ceiling heights', 'Private stone courtyard garden'],
    description:
      'Rare Haut-Marais reception residence blending historic Versailles parquet, monolithic Cipollino marble fireplaces, and serene landscaped courtyard views.',
    agentId: 'agent-elena',
    marketDetails: {
      marketId: 'FR',
      mlsNumber: 'FR-PAR-75003-88',
      energyLabel: 'B',
      cadastralRef: 'Paris 3e · Section AQ · Parcelle 0042',
      agentFeePercent: 4.0,
      hoaOrCondoFeeMonthlyUsd: 620,
      openHouses: [
        { id: 'oh-fr-1', date: 'Sun, Dec 7', startTime: '14:30', endTime: '17:00', host: 'Paris Left & Right Bank Desk' },
      ],
    },
  },
  {
    id: 'prop-es-madrid-salamanca',
    title: 'Residencia Recoletos Terrace',
    subtitle: 'Sunlit corner modernist residence overlooking Retiro Park canopy',
    mode: 'buy',
    category: 'Apartment',
    city: 'Madrid',
    neighborhood: 'Salamanca',
    address: 'Calle de Velázquez 48, 28001 Madrid, Spain',
    lat: 40.4264,
    lng: -3.6838,
    price: 3_150_000,
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3_180,
    yearBuilt: 2024,
    furnishing: 'Furnished',
    parking: 2,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['24/7 Concierge', 'Private Terrace', 'Wellness Spa', 'EV Charging'],
    featured: false,
    architect: 'RCR Arquitectes Interior',
    image: '/images/luxury-tower-detail.jpg',
    highlights: ['CEE Energy Label A', 'South-facing wrap terrace', 'Private residents wellness club'],
    description:
      'In the heart of Salamanca, this corner residence pairs warm Spanish travertine, natural linen wall coverings, and a luminous terrace overlooking mature chestnut trees.',
    agentId: 'agent-elena',
    marketDetails: {
      marketId: 'ES',
      mlsNumber: 'ES-MAD-28001-19',
      energyLabel: 'A',
      cadastralRef: '1849201VK4714N0008TY',
      agentFeePercent: 3.0,
      hoaOrCondoFeeMonthlyUsd: 410,
      openHouses: [
        { id: 'oh-es-1', date: 'Sat, Dec 6', startTime: '11:00', endTime: '13:30', host: 'Madrid Advisory Desk' },
      ],
    },
  },
  {
    id: 'prop-it-milan-brera',
    title: 'Palazzo Brera Courtyard Loft',
    subtitle: 'Milanese rationalist residence with travertine loggia & private lift',
    mode: 'buy',
    category: 'Apartment',
    city: 'Milan',
    neighborhood: 'Brera',
    address: 'Via Solferino 22, 20121 Milano MI, Italy',
    lat: 45.4754,
    lng: 9.1874,
    price: 2_890_000,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2_690,
    yearBuilt: 2023,
    furnishing: 'Semi-Furnished',
    parking: 1,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Private Elevator', 'Private Terrace', 'Smart Home', 'Wine Vault'],
    featured: false,
    architect: 'Vincenzo De Cotiis',
    image: '/images/villa-modern-coastal.jpg',
    highlights: ['APE Classe Energetica A', 'Quiet cloistered garden view', 'Bespoke Italian Ceppo di Gré stone'],
    description:
      'Sculptural Milanese residence tucked behind a quiet Brera courtyard, featuring custom Boffi kitchens, burnished brass apertures, and a sheltered dining loggia.',
    agentId: 'agent-julian',
    marketDetails: {
      marketId: 'IT',
      mlsNumber: 'IT-MI-20121-72',
      energyLabel: 'A',
      cadastralRef: 'Foglio 342 · Particella 118 · Sub. 14',
      agentFeePercent: 3.0,
      hoaOrCondoFeeMonthlyUsd: 380,
    },
  },
  {
    id: 'prop-nl-amsterdam-canal',
    title: 'Keizersgracht Canal House',
    subtitle: 'Restored monumental canal residence with deep landscaped garden',
    mode: 'buy',
    category: 'House',
    city: 'Amsterdam',
    neighborhood: 'Grachtengordel',
    address: 'Keizersgracht 412, 1016 GC Amsterdam, Netherlands',
    lat: 52.3692,
    lng: 4.8842,
    price: 4_120_000,
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3_950,
    yearBuilt: 2023,
    furnishing: 'Unfurnished',
    parking: 1,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Private Terrace', 'Smart Home', 'Wine Vault', 'Solar Microgrid'],
    featured: false,
    architect: 'Studio Piet Boon Restoration',
    image: '/images/architectural-forest-house.jpg',
    highlights: ['Energielabel A++ (hybrid heat pump)', 'Freehold own land (Eigen Grond)', '18m south-facing city garden'],
    description:
      'Iconic Dutch Golden Age canal house seamlessly updated for 21st-century living with monumental sash windows, custom steel garden pavilion, and radiant oak floors.',
    agentId: 'agent-marcus',
    marketDetails: {
      marketId: 'NL',
      mlsNumber: 'NL-AMS-1016-54',
      energyLabel: 'A++',
      cadastralRef: 'Amsterdam Sectie E · Perceel 9421',
      agentFeePercent: 1.5,
      hoaOrCondoFeeMonthlyUsd: 0,
      openHouses: [
        { id: 'oh-nl-1', date: 'Sat, Dec 6', startTime: '13:00', endTime: '15:30', host: 'Amsterdam Canal Desk' },
      ],
    },
  },
  {
    id: 'prop-eu-paris-lease',
    title: 'Saint-Germain Atelier Suite',
    subtitle: 'Furnished architectural duplex for discerning European stays',
    mode: 'rent',
    category: 'Apartment',
    city: 'Paris',
    neighborhood: 'Saint-Germain-des-Prés',
    address: '31 Rue de l’Université, 75007 Paris, France',
    lat: 48.8576,
    lng: 2.3274,
    price: 9_600,
    pricePeriod: '/mo',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1_760,
    yearBuilt: 2022,
    furnishing: 'Furnished',
    parking: 0,
    possessionStatus: 'Ready to Move',
    postedBy: 'Verified Advisor',
    verified: true,
    amenities: ['Smart Home', '24/7 Concierge', 'Private Terrace'],
    featured: false,
    architect: 'Studio KO',
    image: '/images/penthouse-skyline-interior.jpg',
    highlights: ['DPE Class B', 'Private south balcony', 'Turnkey designer furnishings'],
    description:
      'Refined Left Bank apartment overlooking tranquil private gardens, offered fully furnished with curated mid-century pieces and concierge access.',
    agentId: 'agent-elena',
    marketDetails: {
      marketId: 'FR',
      mlsNumber: 'FR-PAR-75007-41',
      energyLabel: 'B',
      cadastralRef: 'Paris 7e · Section AD · Parcelle 0019',
      agentFeePercent: 0,
    },
  },
];

export function getPortalData(): PortalData {
  const raw = rawPortalData as unknown as Omit<PortalData, 'properties'> & {
    properties: RawProperty[];
  };

  const usProperties: Property[] = raw.properties.map((p, index) => ({
    ...p,
    gallery: p.gallery ?? buildDefaultGallery(p.image, p.title),
    floorPlanImage: p.floorPlanImage ?? '/images/architectural-floor-plan.jpg',
    floorPlanSpecs: p.floorPlanSpecs ?? DEFAULT_FLOOR_SPECS,
    videoTour: p.videoTour ?? {
      duration: '3:24',
      narrator: 'Architectural Advisory Desk',
      chapters: buildDefaultVideoChapters(p.image),
    },
    virtualTourRooms: p.virtualTourRooms ?? buildDefaultVirtualRooms(p.id),
    marketDetails: p.marketDetails ?? buildUsMarketDetails(p, index),
  }));

  const intlProperties: Property[] = INTERNATIONAL_RAW_PROPERTIES.map((p) => ({
    ...p,
    gallery: p.gallery ?? buildDefaultGallery(p.image, p.title),
    floorPlanImage: p.floorPlanImage ?? '/images/architectural-floor-plan.jpg',
    floorPlanSpecs: p.floorPlanSpecs ?? DEFAULT_FLOOR_SPECS,
    videoTour: p.videoTour ?? {
      duration: '3:18',
      narrator: 'International Advisory Desk',
      chapters: buildDefaultVideoChapters(p.image),
    },
    virtualTourRooms: p.virtualTourRooms ?? buildDefaultVirtualRooms(p.id),
    marketDetails: p.marketDetails,
  }));

  return {
    ...raw,
    properties: [...usProperties, ...intlProperties],
  };
}

export function getPropertyById(id: string): Property | undefined {
  return getPortalData().properties.find((p) => p.id === id);
}
