import 'server-only';

const UPSTREAM_TIMEOUT_MS = 5000;
const UPSTREAM_REVALIDATE_SECONDS = 60;

export class UpstreamError extends Error {
  status: number;

  constructor(status: number, path: string) {
    super(`Upstream request failed (${status}) for ${path}`);
    this.name = 'UpstreamError';
    this.status = status;
  }
}

/**
 * The seam where a real CMS/backend plugs in. While `UPSTREAM_API_URL` is
 * unset, the data layer falls back to the fixtures in `src/mock`.
 * This is the only module that reads upstream configuration.
 */
export function isUpstreamConfigured(): boolean {
  return Boolean(process.env.UPSTREAM_API_URL);
}

export async function fetchUpstream<TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> {
  const upstreamUrl = process.env.UPSTREAM_API_URL;
  if (!upstreamUrl) {
    throw new Error('UPSTREAM_API_URL is not configured');
  }

  const response = await fetch(`${upstreamUrl}${path}`, {
    next: { revalidate: UPSTREAM_REVALIDATE_SECONDS },
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new UpstreamError(response.status, path);
  }

  return response.json() as Promise<TResponse>;
}
