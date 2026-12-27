import LandingPageClient from '@/components/LandingPageClient';
import { getLocalizedPortfolio } from '@/lib/portfolio-service';

export const dynamic = 'force-dynamic';

export default async function HomePage({ params }) {
  const { locale } = await params;
  const portfolio = await getLocalizedPortfolio(locale);

  return <LandingPageClient portfolio={portfolio} />;
}
