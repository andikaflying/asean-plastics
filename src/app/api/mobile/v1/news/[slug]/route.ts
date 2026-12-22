import { type NextRequest } from 'next/server';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { presentMobileNewsArticle } from '@/server/bff/mobile/presenters';
import { getMobileOrigin, respondMobile, respondMobileError } from '@/server/bff/mobile/respond';
import { getNewsArticle, NewsNotFoundError } from '@/server/data/news';

export async function GET(request: NextRequest, ctx: RouteContext<'/api/mobile/v1/news/[slug]'>) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const { slug } = await ctx.params;

  try {
    const article = await getNewsArticle(slug);
    return respondMobile(presentMobileNewsArticle(article, getMobileOrigin(request)));
  } catch (error) {
    if (error instanceof NewsNotFoundError) {
      return respondMobileError('NOT_FOUND', 'Article not found', 404);
    }
    throw error;
  }
}
