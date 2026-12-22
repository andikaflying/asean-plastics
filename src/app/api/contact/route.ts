import { NextResponse, type NextRequest } from 'next/server';
import { CONTACT_RATE_LIMIT } from '@/constants/bff';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { createContactMessage } from '@/server/data/contact';
import { validateCsrf } from '@/server/proxy/csrf';
import { isRateLimited } from '@/server/rate-limit';

export async function POST(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  // Defence in depth: src/proxy.ts already enforces this on the exact path.
  const csrfRejection = validateCsrf(request);
  if (csrfRejection) return csrfRejection;

  if (isRateLimited(request, 'contact', CONTACT_RATE_LIMIT)) {
    return NextResponse.json({ message: 'Too many requests' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Request body must be valid JSON' }, { status: 400 });
  }

  const result = await createContactMessage(body);

  if (!result.isOk) {
    return NextResponse.json({ fieldErrors: result.fieldErrors }, { status: 422 });
  }

  return NextResponse.json({ message: result.message }, { status: 201 });
}
