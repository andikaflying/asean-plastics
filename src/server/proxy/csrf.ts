import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_MAX_AGE_SECONDS, COOKIE_NAMES, HEADER_NAMES } from '@/constants/bff';

function rejectCsrf() {
  return NextResponse.json({ message: 'Invalid CSRF token' }, { status: 403 });
}

/**
 * Double-submit cookie plus an Origin check for browser mutations: the
 * `csrf_token` cookie must be echoed in the `x-csrf-token` header, and the
 * Origin must match the Host the request was addressed to.
 */
export function validateCsrf(request: NextRequest): NextResponse | null {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');

  try {
    if (!origin || !host || new URL(origin).host !== host) return rejectCsrf();
  } catch {
    return rejectCsrf();
  }

  const cookieToken = request.cookies.get(COOKIE_NAMES.csrfToken)?.value;
  const headerToken = request.headers.get(HEADER_NAMES.csrfToken);
  if (!cookieToken || cookieToken !== headerToken) return rejectCsrf();

  return null;
}

/** The cookie is deliberately readable by JS — that is what double-submit needs. */
export function shouldIssueCsrfCookie(request: NextRequest): boolean {
  return (
    request.method === 'GET' &&
    !request.nextUrl.pathname.startsWith('/api') &&
    !request.cookies.has(COOKIE_NAMES.csrfToken)
  );
}

export function setCsrfCookie(request: NextRequest, response: NextResponse): void {
  response.cookies.set({
    name: COOKIE_NAMES.csrfToken,
    value: crypto.randomUUID(),
    path: '/',
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
}
