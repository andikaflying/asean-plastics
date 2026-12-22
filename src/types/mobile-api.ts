export type MobileImage = {
  url: string;
  aspectRatio: number;
  alt: string;
};

export type MobileResponse<TPayload, TMeta = Record<string, never>> = {
  data: TPayload;
  meta: TMeta;
};

export type MobileListMeta = {
  total: number;
  nextCursor: string | null;
};

export type MobileApiError = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[] | undefined>;
  };
};

export type MobileNewsBodyBlock =
  | { type: 'lede'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string; attribution?: string }
  | {
      type: 'figure';
      url: string;
      aspectRatio: number;
      alt: string;
      caption?: string;
    };

export type MobileNewsSummary = {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  image: MobileImage;
  summary: string;
  shareUrl: string;
};

export type MobileNewsArticle = MobileNewsSummary & {
  body: MobileNewsBodyBlock[];
  source?: { label: string; url: string };
};

export type MobileResourceAction = {
  kind: 'download' | 'open';
  label: 'Save' | 'Open';
  url: string;
};

export type MobileResourceItem = {
  id: string;
  title: string;
  typeLabel: string;
  format: string;
  year: number;
  keywords: string[];
  extraKeywordCount: number;
  source: string;
  action: MobileResourceAction;
};

export type MobileTrainingItem = {
  id: string;
  title: string;
  category: string;
  image: MobileImage;
  durationMinutes: number;
};

export type MobileOpportunityItem = {
  id: string;
  title: string;
  kind: string;
  image: MobileImage;
  date: string;
  location: string;
};

export type MobileHome = {
  hero: { title: string; subtitle: string };
  featuredResources: MobileResourceItem[];
  news: MobileNewsSummary[];
  trainings: MobileTrainingItem[];
  opportunities: MobileOpportunityItem[];
};

export type MobileTabItem = {
  id: string;
  label: string;
  endpoint: string;
};

export type MobileConfig = {
  minSupportedVersion: string;
  featureFlags: Record<string, boolean>;
  tabs: MobileTabItem[];
};

export type MobileFacetOption = { value: string; label: string };

export type MobileLibraryFilters = {
  types: MobileFacetOption[];
  themes: MobileFacetOption[];
  geographies: MobileFacetOption[];
  formats: MobileFacetOption[];
  languages: MobileFacetOption[];
  sortOrders: MobileFacetOption[];
  yearRange: { min: number; max: number };
};
