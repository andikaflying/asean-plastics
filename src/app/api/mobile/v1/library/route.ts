import { type NextRequest } from 'next/server';
import { MOBILE_PAGE_SIZE } from '@/constants/bff';
import { parseKnowledgeHubSearchParams } from '@/lib/knowledge-hub-params';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { presentMobileResources } from '@/server/bff/mobile/presenters';
import { respondMobile, respondMobileError } from '@/server/bff/mobile/respond';
import { listKnowledgeResources } from '@/server/data/knowledge-resources';
import type { MobileListMeta } from '@/types/mobile-api';
import { decodeCursor, encodeCursor } from '@/utils/encode-cursor';

export async function GET(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const { searchParams } = request.nextUrl;
  const cursor = searchParams.get('cursor');
  const page = cursor ? decodeCursor(cursor) : 1;

  if (page === null) {
    return respondMobileError('INVALID_CURSOR', 'The cursor is not valid', 400);
  }

  const query = { ...parseKnowledgeHubSearchParams(searchParams), page };
  const result = await listKnowledgeResources(query, {
    perPage: MOBILE_PAGE_SIZE,
  });
  const hasNextPage = result.page < result.totalPages;

  return respondMobile(presentMobileResources(result.data), {
    total: result.total,
    nextCursor: hasNextPage ? encodeCursor(result.page + 1) : null,
  } satisfies MobileListMeta);
}
