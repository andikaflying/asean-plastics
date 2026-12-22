import { NextResponse, type NextRequest } from 'next/server';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { parseKnowledgeHubSearchParams } from '@/lib/knowledge-hub-params';
import { listKnowledgeResources } from '@/server/data/knowledge-resources';

export async function GET(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const query = parseKnowledgeHubSearchParams(request.nextUrl.searchParams);

  return NextResponse.json(await listKnowledgeResources(query));
}
