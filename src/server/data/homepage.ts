import 'server-only';
import { HERO_SLIDES, HOMEPAGE_NEWS_SLUGS, HOMEPAGE_RESOURCE_COUNT } from '@/constants/homepage';
import { OPPORTUNITIES } from '@/constants/opportunities';
import { TRAINING_COURSES } from '@/constants/trainings';
import { listNewsArticles } from '@/server/data/news';
import { listResourceHighlights } from '@/server/data/knowledge-resources';

/** Aggregates every homepage surface in one server-side round trip. */
export async function getHomepageContent() {
  const [newsArticles, resources] = await Promise.all([
    listNewsArticles({ slugs: HOMEPAGE_NEWS_SLUGS }),
    listResourceHighlights(HOMEPAGE_RESOURCE_COUNT),
  ]);

  return {
    hero: HERO_SLIDES[0] ?? { title: '', subtitle: '' },
    newsArticles,
    resources,
    trainings: TRAINING_COURSES,
    opportunities: OPPORTUNITIES,
  };
}
