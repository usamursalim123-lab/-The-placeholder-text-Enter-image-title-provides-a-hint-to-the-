import { getPortalData } from '@/lib/portalData';
import HomePortal from '@/components/HomePortal';

export default function HomePage() {
  const data = getPortalData();
  return <HomePortal data={data} />;
}
