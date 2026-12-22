export const MOBILE_API_PREFIX = '/api/mobile';
export const MOBILE_API_VERSION = 'v1';
export const MIN_MOBILE_CLIENT_VERSION = '1.0.0';
export const MOBILE_PAGE_SIZE = 4;
export const MOBILE_PLATFORMS = ['ios', 'android'] as const;

export const HEADER_NAMES = {
  requestId: 'x-request-id',
  clientPlatform: 'x-client-platform',
  clientVersion: 'x-client-version',
  csrfToken: 'x-csrf-token',
} as const;

export const COOKIE_NAMES = {
  csrfToken: 'csrf_token',
  knowledgeHubSort: 'kh_sort',
} as const;

export const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** Mock-grade limiter; production should rely on the host's rate limiting too. */
export const CONTACT_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 60 * 1000,
} as const;

/** Native-app tab bar — mobile terminology differs from the website nav. */
export const MOBILE_TAB_ITEMS = [
  { id: 'home', label: 'Home', endpoint: '/api/mobile/v1/home' },
  { id: 'library', label: 'Library', endpoint: '/api/mobile/v1/library' },
  { id: 'news', label: 'News', endpoint: '/api/mobile/v1/news' },
  { id: 'contact', label: 'Contact', endpoint: '/api/mobile/v1/contact' },
] as const;

export const MOBILE_FEATURE_FLAGS = {
  isLibrarySearchEnabled: true,
  isContactFormEnabled: true,
} as const;
