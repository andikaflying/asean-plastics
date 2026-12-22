import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { KnowledgeHubHero } from '@/components/features/knowledge-hub/KnowledgeHubHero';
import { FeaturedResources } from '@/components/features/knowledge-hub/FeaturedResources';
import { ResourceToolbar } from '@/components/features/knowledge-hub/ResourceToolbar';
import { KnowledgeHubFilters } from '@/components/features/knowledge-hub/KnowledgeHubFilters';
import { ResourceGrid } from '@/components/features/knowledge-hub/ResourceGrid';
import { ShareResearchCta } from '@/components/features/knowledge-hub/ShareResearchCta';
import { getQueryClient } from '@/lib/query-client';
import {
  toURLSearchParams,
  parseKnowledgeHubSearchParams,
  hasActiveKnowledgeHubFilters,
  serializeKnowledgeHubQuery,
} from '@/lib/knowledge-hub-params';
import { listKnowledgeResources } from '@/server/data/knowledge-resources';
import { KNOWLEDGE_RESOURCE_KEYS } from '@/constants/query-keys';
import { COOKIE_NAMES } from '@/constants/bff';
import { SORT_OPTIONS } from '@/constants/knowledge-hub';
import type { NextSearchParams } from '@/lib/knowledge-hub-params';

export const metadata: Metadata = {
  title: 'Knowledge Hub | ASEAN Plastics Knowledge Platform',
  description:
    'Discover research, policy tools, and practical guides tackling plastic pollution across Southeast Asia.',
};

type KnowledgeHubPageProps = {
  searchParams: Promise<NextSearchParams>;
};

export default async function KnowledgeHubPage({ searchParams }: KnowledgeHubPageProps) {
  const urlSearchParams = toURLSearchParams(await searchParams);
  const query = parseKnowledgeHubSearchParams(urlSearchParams);

  // A returning visitor's sort choice lives in a cookie; fold it into the URL
  // (the single source of truth for client + server) when none was given.
  if (!urlSearchParams.has('sort')) {
    const savedSort = (await cookies()).get(COOKIE_NAMES.knowledgeHubSort)?.value;
    const isValidSavedSort = SORT_OPTIONS.some((option) => option.value === savedSort);

    if (savedSort && isValidSavedSort && savedSort !== query.sort) {
      const queryString = serializeKnowledgeHubQuery({
        ...query,
        sort: savedSort as typeof query.sort,
      });
      redirect(`/knowledge-hub?${queryString}`);
    }
  }

  const queryClient = getQueryClient();
  const resourceList = await listKnowledgeResources(query);
  queryClient.setQueryData(KNOWLEDGE_RESOURCE_KEYS.list(query), resourceList);

  const shouldShowFeatured = query.page === 1 && !hasActiveKnowledgeHubFilters(query);

  return (
    <>
      <KnowledgeHubHero />
      {shouldShowFeatured && (
        <FeaturedResources
          resources={resourceList.featured}
          className="-mt-16 pb-4 lg:-mt-[20.5rem]"
        />
      )}
      <ResourceToolbar />
      <Container className="py-8 lg:py-12">
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[18rem_1fr] lg:items-start lg:gap-x-32">
          <KnowledgeHubFilters />
          <ResourceGrid />
        </div>
      </Container>
      <ShareResearchCta />
    </>
  );
}
