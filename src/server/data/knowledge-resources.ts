import 'server-only';
import knowledgeResourcesFixture from '@/mock/knowledge-resources.json';
import { filterKnowledgeResources } from '@/lib/filter-knowledge-resources';
import type {
  KnowledgeResource,
  ResourceListQuery,
  ResourceListResponse,
} from '@/types/knowledge-resource';
import { fetchUpstream, isUpstreamConfigured } from '@/server/upstream/client';

async function loadAllKnowledgeResources(): Promise<KnowledgeResource[]> {
  if (isUpstreamConfigured()) {
    return fetchUpstream<KnowledgeResource[]>('/knowledge-resources');
  }

  return knowledgeResourcesFixture as KnowledgeResource[];
}

export async function listKnowledgeResources(
  query: ResourceListQuery,
  options?: { perPage?: number },
): Promise<ResourceListResponse> {
  const resources = await loadAllKnowledgeResources();

  return filterKnowledgeResources(resources, query, options?.perPage);
}

/** First `limit` resources, used by homepage surfaces. */
export async function listResourceHighlights(limit: number): Promise<KnowledgeResource[]> {
  const resources = await loadAllKnowledgeResources();

  return resources.slice(0, limit);
}
