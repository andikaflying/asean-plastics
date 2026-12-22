import { type NextRequest } from 'next/server';
import { CONTACT_RATE_LIMIT } from '@/constants/bff';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { respondMobile, respondMobileError } from '@/server/bff/mobile/respond';
import { createContactMessage } from '@/server/data/contact';
import { isRateLimited } from '@/server/rate-limit';

export async function POST(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  if (isRateLimited(request, 'contact', CONTACT_RATE_LIMIT)) {
    return respondMobileError('RATE_LIMITED', 'Too many requests, try again shortly', 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return respondMobileError('INVALID_JSON', 'Request body must be valid JSON', 400);
  }

  const result = await createContactMessage(body);

  if (!result.isOk) {
    return respondMobileError('VALIDATION', 'Some fields are invalid', 422, result.fieldErrors);
  }

  return respondMobile({ message: result.message }, undefined, { status: 201 });
}
