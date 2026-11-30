import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { getPortalData } from '@/lib/portalData';
import { PortalStoreProvider } from '@/components/PortalStoreProvider';
import GlobalPortalChrome from '@/components/GlobalPortalChrome';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vespera — Architectural Luxury Real Estate',
  description:
    'Discover curated architectural residences, interactive Google Maps discovery, 360° virtual tours, and international mortgage & tax analytics across US, CA, UK, AU, and EU markets.',
  openGraph: {
    title: 'Vespera — Architectural Luxury Real Estate',
    description:
      'Discover curated architectural residences, interactive Google Maps discovery, 360° virtual tours, and international mortgage & tax analytics across US, CA, UK, AU, and EU markets.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vespera — Architectural Luxury Real Estate',
    description:
      'Discover curated architectural residences, interactive Google Maps discovery, 360° virtual tours, and international mortgage & tax analytics across US, CA, UK, AU, and EU markets.',
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = window.localStorage.getItem('vespera-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const data = getPortalData();

  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="min-h-screen antialiased selection:bg-[#C8643C]/20 selection:text-[#0B2B2B] dark:selection:bg-[#E8A34F]/25 dark:selection:text-[#FFFDF8]"
        suppressHydrationWarning
      >
        <PortalStoreProvider>
          {children}
          <GlobalPortalChrome properties={data.properties} />
        </PortalStoreProvider>
      </body>
    </html>
  );
}
