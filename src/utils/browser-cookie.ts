import { COOKIE_MAX_AGE_SECONDS } from '@/constants/bff';

/** Browser-only. Reads a non-httpOnly cookie by name. */
export function getBrowserCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;

  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${name}=`));

  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined;
}

/** Browser-only. Writes a first-party, non-sensitive preference cookie. */
export function setBrowserCookie(name: string, value: string): void {
  if (typeof document === 'undefined') return;

  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}
