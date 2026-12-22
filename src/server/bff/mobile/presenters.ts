import 'server-only';
import {
  RESOURCE_KEYWORD_TAG_LIMIT,
  RESOURCE_TYPE_OPTIONS,
  getFacetLabel,
} from '@/constants/knowledge-hub';
import type { KnowledgeResource } from '@/types/knowledge-resource';
import type { NewsArticle, NewsBodyBlock } from '@/types/news';
import type {
  MobileImage,
  MobileNewsArticle,
  MobileNewsBodyBlock,
  MobileNewsSummary,
  MobileOpportunityItem,
  MobileResourceItem,
  MobileTrainingItem,
} from '@/types/mobile-api';
import type { Opportunity } from '@/types/opportunity';
import type { TrainingCourse } from '@/types/training';
import { toAbsoluteUrl } from '@/utils/to-absolute-url';

const ASPECT_RATIO_PRECISION = 1000;

function toMobileImage(
  image: { src: string; width: number; height: number },
  alt: string,
  origin: string,
): MobileImage {
  return {
    url: toAbsoluteUrl(image.src, origin),
    aspectRatio:
      Math.round((image.width / image.height) * ASPECT_RATIO_PRECISION) / ASPECT_RATIO_PRECISION,
    alt,
  };
}

function toMobileBodyBlock(block: NewsBodyBlock, origin: string): MobileNewsBodyBlock {
  if (block.type !== 'figure') return block;

  const { url, aspectRatio, alt } = toMobileImage(block, block.alt, origin);

  return { type: 'figure', url, aspectRatio, alt, caption: block.caption };
}

export function presentMobileNewsSummary(article: NewsArticle, origin: string): MobileNewsSummary {
  return {
    slug: article.slug,
    title: article.title,
    category: article.category,
    publishedAt: article.publishedAt,
    image: toMobileImage(article.image, article.image.alt, origin),
    summary: article.excerpt,
    shareUrl: toAbsoluteUrl(`/news/${article.slug}`, origin),
  };
}

export function presentMobileNewsArticle(article: NewsArticle, origin: string): MobileNewsArticle {
  return {
    ...presentMobileNewsSummary(article, origin),
    body: article.body.map((block) => toMobileBodyBlock(block, origin)),
    source: article.source,
  };
}

/** Native clients may not sandbox `javascript:`/`data:` URLs like browsers do. */
function hasSafeAccessUrl(resource: KnowledgeResource): boolean {
  return /^(https?:\/\/|\/(?!\/))/i.test(resource.access.url);
}

export function presentMobileResources(resources: KnowledgeResource[]): MobileResourceItem[] {
  return resources.filter(hasSafeAccessUrl).map(presentMobileResource);
}

export function presentMobileResource(resource: KnowledgeResource): MobileResourceItem {
  const isExternal = resource.access.kind === 'external';
  const keywords = resource.keywords.slice(0, RESOURCE_KEYWORD_TAG_LIMIT);

  return {
    id: resource.id,
    title: resource.title,
    typeLabel: getFacetLabel(RESOURCE_TYPE_OPTIONS, resource.type),
    format: resource.format,
    year: resource.publicationYear,
    keywords,
    extraKeywordCount: resource.keywords.length - keywords.length,
    source: resource.source,
    action: {
      kind: isExternal ? 'open' : 'download',
      label: isExternal ? 'Open' : 'Save',
      url: resource.access.url,
    },
  };
}

export function presentMobileTraining(course: TrainingCourse, origin: string): MobileTrainingItem {
  return {
    id: course.id,
    title: course.title,
    category: course.category,
    image: toMobileImage(course.image, course.title, origin),
    durationMinutes: course.durationMinutes,
  };
}

export function presentMobileOpportunity(
  opportunity: Opportunity,
  origin: string,
): MobileOpportunityItem {
  return {
    id: opportunity.id,
    title: opportunity.title,
    kind: opportunity.kind,
    image: toMobileImage(opportunity.image, opportunity.title, origin),
    date: opportunity.date,
    location: opportunity.location,
  };
}
