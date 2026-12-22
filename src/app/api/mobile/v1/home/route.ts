import { type NextRequest } from 'next/server';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { getMobileOrigin, respondMobile } from '@/server/bff/mobile/respond';
import {
  presentMobileNewsSummary,
  presentMobileOpportunity,
  presentMobileResources,
  presentMobileTraining,
} from '@/server/bff/mobile/presenters';
import { getHomepageContent } from '@/server/data/homepage';
import type { MobileHome } from '@/types/mobile-api';

export async function GET(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const origin = getMobileOrigin(request);
  const content = await getHomepageContent();

  const home: MobileHome = {
    hero: { title: content.hero.title, subtitle: content.hero.subtitle },
    featuredResources: presentMobileResources(content.resources),
    news: content.newsArticles.map((article) => presentMobileNewsSummary(article, origin)),
    trainings: content.trainings.map((course) => presentMobileTraining(course, origin)),
    opportunities: content.opportunities.map((item) => presentMobileOpportunity(item, origin)),
  };

  return respondMobile(home);
}
