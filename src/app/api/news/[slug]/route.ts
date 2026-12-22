import { NextResponse, type NextRequest } from 'next/server';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { getNewsArticle, NewsNotFoundError } from '@/server/data/news';

export async function GET(request: NextRequest, ctx: RouteContext<'/api/news/[slug]'>) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const { slug } = await ctx.params;

  try {
    return NextResponse.json(await getNewsArticle(slug));
  } catch (error) {
    if (error instanceof NewsNotFoundError) {
      return NextResponse.json({ message: 'Article not found' }, { status: 404 });
    }
    throw error;
  }
}
