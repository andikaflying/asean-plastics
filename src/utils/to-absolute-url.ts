/** Resolves a site-relative path (e.g. `/images/a.webp`) against an origin. */
export function toAbsoluteUrl(path: string, origin: string): string {
  return new URL(path, origin).toString();
}
