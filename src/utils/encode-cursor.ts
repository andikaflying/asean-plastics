const CURSOR_PREFIX = 'page:';

/** Opaque pagination cursor — clients must treat it as an unreadable token. */
export function encodeCursor(page: number): string {
  return btoa(`${CURSOR_PREFIX}${page}`).replace(/=+$/, '');
}

/** Returns the page number, or `null` when the cursor is malformed. */
export function decodeCursor(cursor: string): number | null {
  try {
    const decoded = atob(cursor);
    if (!decoded.startsWith(CURSOR_PREFIX)) return null;

    const page = Number(decoded.slice(CURSOR_PREFIX.length));
    return Number.isInteger(page) && page >= 1 ? page : null;
  } catch {
    return null;
  }
}
