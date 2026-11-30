import type {
  BrandingSettings,
  FontPresetId,
  IntegrationSettings,
} from './types';

export interface PalettePreset {
  id: string;
  name: string;
  primaryDark: string;
  surfaceDark: string;
  canvasLight: string;
  accentColor: string;
  highlightColor: string;
}

export const BRAND_PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'ink-teal-copper',
    name: 'Ink Teal & Copper (Default)',
    primaryDark: '#0B2B2B',
    surfaceDark: '#123C3A',
    canvasLight: '#F3EBDD',
    accentColor: '#C8643C',
    highlightColor: '#E8A34F',
  },
  {
    id: 'obsidian-brass',
    name: 'Obsidian & Aged Brass',
    primaryDark: '#151922',
    surfaceDark: '#1E2532',
    canvasLight: '#F4F1EA',
    accentColor: '#A8763E',
    highlightColor: '#D9AE6C',
  },
  {
    id: 'british-racing-gold',
    name: 'Heritage Forest & Ochre',
    primaryDark: '#0F241D',
    surfaceDark: '#18362B',
    canvasLight: '#F2EFE9',
    accentColor: '#B85D3B',
    highlightColor: '#DDA15E',
  },
  {
    id: 'mediterranean-slate',
    name: 'Maritime Slate & Terracotta',
    primaryDark: '#13293D',
    surfaceDark: '#1B3B54',
    canvasLight: '#F5EFE6',
    accentColor: '#C2593F',
    highlightColor: '#E49B4E',
  },
];

export const FONT_PRESETS: Record<
  FontPresetId,
  { label: string; displayStack: string; bodyStack: string }
> = {
  'editorial-classic': {
    label: 'Playfair Display + Inter (Default)',
    displayStack: 'var(--font-playfair), "Playfair Display", Georgia, serif',
    bodyStack: 'var(--font-inter), "Inter", system-ui, -apple-system, sans-serif',
  },
  'modern-gallery': {
    label: 'Didot / Bodoni Serif + Inter',
    displayStack: '"Didot", "Bodoni MT", "Playfair Display", Georgia, serif',
    bodyStack: 'var(--font-inter), "Inter", system-ui, sans-serif',
  },
  'architectural-serif': {
    label: 'Baskerville / Georgia + System Sans',
    displayStack: '"Baskerville", "Libre Baskerville", Georgia, serif',
    bodyStack: 'var(--font-inter), -apple-system, BlinkMacSystemFont, sans-serif',
  },
  'clean-sans': {
    label: 'Contemporary Geometric Sans',
    displayStack: 'var(--font-inter), "Helvetica Neue", system-ui, sans-serif',
    bodyStack: 'var(--font-inter), "Helvetica Neue", system-ui, sans-serif',
  },
};

export const DEFAULT_BRANDING: BrandingSettings = {
  agencyName: 'Vespera',
  legalEntityName: 'Vespera International Estates LLC',
  tagline:
    'Architectural luxury real estate brokerage, 360° virtual inspections, and cross-border private mortgage advisory.',
  heroHeadline: 'Find a home that feels like yours',
  heroSubheadline:
    'Curated architectural residences, verified provenance, and private mortgage advisory across the United States, Canada, UK, Australia, and Europe.',
  heroMediaType: 'image',
  heroMediaUrl: '/images/hero-luxury-residence.jpg',
  logoDataUrl: null,
  primaryDark: '#0B2B2B',
  surfaceDark: '#123C3A',
  canvasLight: '#F3EBDD',
  accentColor: '#C8643C',
  highlightColor: '#E8A34F',
  fontPreset: 'editorial-classic',
  contactPhone: '+1 (212) 555-0194',
  contactEmail: 'desk@vesperaestates.com',
  headquartersAddress: '450 Mercer Street, Suite 1400, New York, NY 10013',
  licenseNumber: 'NY-109912348 · CA DRE #02184910',
  brokerageDisclosure:
    'Licensed Real Estate Brokerage. Property data, floor areas, taxes, and mortgage estimates are for informational purposes and subject to independent verification.',
  privacyEmail: 'privacy@vesperaestates.com',
  socialLinks: {
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
};

export const DEFAULT_INTEGRATIONS: IntegrationSettings = {
  activeDataAdapter: 'mock-json',
  mlsIdx: {
    enabled: false,
    provider: 'RESO Web API',
    endpointUrl: 'https://api.bridgedataoutput.com/api/v2/OData/test',
    apiKeyMasked: 'reso_live_••••••••••••9a4f',
    syncIntervalMinutes: 15,
  },
  supabasePostgres: {
    enabled: false,
    projectUrl: 'https://your-agency.supabase.co',
    tableName: 'properties',
  },
  restApi: {
    enabled: false,
    baseUrl: 'https://api.yourbrokerage.com/v1',
    authHeaderName: 'Authorization',
  },
  googleMaps: {
    enabled: true,
    mapId: 'DEMO_MAP_ID',
    placesEnabled: true,
    streetViewEnabled: true,
  },
  googleAnalytics: {
    enabled: false,
    measurementId: 'G-XXXXXXXXXX',
  },
  crmWebhook: {
    enabled: false,
    provider: 'HubSpot',
    webhookUrl: 'https://hooks.hubspot.com/v1/real-estate-leads',
  },
  emailProvider: {
    enabled: false,
    provider: 'Resend',
    fromAddress: 'advisory@yourbrokerage.com',
  },
  stripe: {
    enabled: false,
    mode: 'test',
    publishableKeyMasked: 'pk_test_51••••••••••••••••••',
  },
};

/**
 * Applies live white-label CSS tokens & font stacks onto documentElement
 */
export function applyBrandingToDocument(
  branding: BrandingSettings,
  isDark: boolean
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--token-ink-teal', branding.primaryDark);
  root.style.setProperty('--token-deep-forest', branding.surfaceDark);
  root.style.setProperty('--token-warm-sand', branding.canvasLight);
  root.style.setProperty('--token-copper', branding.accentColor);
  root.style.setProperty('--token-amber-glow', branding.highlightColor);

  root.style.setProperty(
    '--surface-canvas',
    isDark ? branding.primaryDark : branding.canvasLight
  );
  root.style.setProperty(
    '--surface-card',
    isDark ? branding.surfaceDark : '#FFFDF8'
  );

  const fontCfg = FONT_PRESETS[branding.fontPreset] ?? FONT_PRESETS['editorial-classic'];
  root.style.setProperty('--brand-font-display', fontCfg.displayStack);
  root.style.setProperty('--brand-font-body', fontCfg.bodyStack);
}
