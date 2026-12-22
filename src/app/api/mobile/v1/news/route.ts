import { type NextRequest } from 'next/server';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { presentMobileNewsSummary } from '@/server/bff/mobile/presenters';
import { getMobileOrigin, respondMobile } from '@/server/bff/mobile/respond';
import { listNewsArticles } from '@/server/data/news';

export async function GET(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const origin = getMobileOrigin(request);
  const articles = await listNewsArticles();

  return respondMobile(articles.map((article) => presentMobileNewsSummary(article, origin)));
}
