import { NextResponse, type NextRequest } from 'next/server';
import { HEADER_NAMES, MOBILE_API_PREFIX } from '@/constants/bff';
import { setCsrfCookie, shouldIssueCsrfCookie, validateCsrf } from '@/server/proxy/csrf';
import { getVersionedMobilePath, validateMobileClient } from '@/server/proxy/mobile-client';

const CONTACT_PATH = '/api/contact';

function withRequestId(response: NextResponse, requestId: string): NextResponse {
  response.headers.set(HEADER_NAMES.requestId, requestId);
  return response;
}

/**
 * BFF edge: tags every request with an id, versions + gates the native-app
 * API, protects browser mutations with CSRF, and issues the CSRF cookie.
 * Keep it cheap — real data work belongs in `src/server/data`.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestId = crypto.randomUUID();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(HEADER_NAMES.requestId, requestId);

  if (pathname === MOBILE_API_PREFIX || pathname.startsWith(`${MOBILE_API_PREFIX}/`)) {
    const rejection = validateMobileClient(request);
    if (rejection) return withRequestId(rejection, requestId);

    const versionedPath = getVersionedMobilePath(pathname);
    if (versionedPath) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = versionedPath;
      return withRequestId(
        NextResponse.rewrite(rewriteUrl, {
          request: { headers: requestHeaders },
        }),
        requestId,
      );
    }
  }

  if (pathname === CONTACT_PATH && request.method === 'POST') {
    const rejection = validateCsrf(request);
    if (rejection) return withRequestId(rejection, requestId);
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (shouldIssueCsrfCookie(request)) setCsrfCookie(request, response);

  return withRequestId(response, requestId);
}

export const config = {
  matcher: ['/api/:path*', '/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
