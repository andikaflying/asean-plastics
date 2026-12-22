import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { getBaseUrl } from '@/lib/get-base-url';
import type { MobileApiError, MobileResponse } from '@/types/mobile-api';

/** Absolute URLs in mobile payloads must point at the public site. */
export function getMobileOrigin(request: NextRequest): string {
  // In production never derive absolute URLs from the (spoofable) Host header.
  return process.env.NODE_ENV === 'production' ? getBaseUrl() : request.nextUrl.origin;
}

export function respondMobile<TPayload, TMeta = Record<string, never>>(
  data: TPayload,
  meta?: TMeta,
  init?: ResponseInit,
): NextResponse<MobileResponse<TPayload, TMeta>> {
  return NextResponse.json({ data, meta: meta ?? ({} as TMeta) }, init);
}

export function respondMobileError(
  code: string,
  message: string,
  status: number,
  fields?: MobileApiError['error']['fields'],
): NextResponse<MobileApiError> {
  return NextResponse.json({ error: { code, message, ...(fields && { fields }) } }, { status });
}
