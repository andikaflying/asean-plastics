import 'server-only';
import { cache } from 'react';
import newsFixture from '@/mock/news.json';
import type { NewsArticle } from '@/types/news';
import { fetchUpstream, isUpstreamConfigured, UpstreamError } from '@/server/upstream/client';

/** Guards the upstream path (e.g. `..`) as well as the fixture lookup. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class NewsNotFoundError extends Error {
  constructor(slug: string) {
    super(`News article not found: ${slug}`);
    this.name = 'NewsNotFoundError';
  }
}

async function loadAllNewsArticles(): Promise<NewsArticle[]> {
  if (isUpstreamConfigured()) {
    return fetchUpstream<NewsArticle[]>('/news');
  }

  return newsFixture as NewsArticle[];
}

/** Wrapped in `cache()` so `generateMetadata` and the page share one read. */
export const getNewsArticle = cache(async (slug: string): Promise<NewsArticle> => {
  if (!SLUG_PATTERN.test(slug)) throw new NewsNotFoundError(slug);

  if (isUpstreamConfigured()) {
    try {
      return await fetchUpstream<NewsArticle>(`/news/${encodeURIComponent(slug)}`);
    } catch (error) {
      if (error instanceof UpstreamError && error.status === 404) {
        throw new NewsNotFoundError(slug);
      }
      throw error;
    }
  }

  const article = (newsFixture as NewsArticle[]).find((item) => item.slug === slug);
  if (!article) throw new NewsNotFoundError(slug);

  return article;
});

/** Returns articles in the order of `slugs` when given; unknown slugs are skipped. */
export async function listNewsArticles(options?: {
  slugs?: readonly string[];
}): Promise<NewsArticle[]> {
  const articles = await loadAllNewsArticles();
  const slugs = options?.slugs;
  if (!slugs) return articles;

  return slugs
    .map((slug) => articles.find((article) => article.slug === slug))
    .filter((article): article is NewsArticle => Boolean(article));
}
