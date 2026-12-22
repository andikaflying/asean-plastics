import 'server-only';
import { z } from 'zod';
import { CONTACT_FORM_SCHEMA } from '@/lib/contact-schema';
import type { CreateContactMessageResult } from '@/types/contact';
import { fetchUpstream, isUpstreamConfigured } from '@/server/upstream/client';

const CONTACT_SUCCESS_MESSAGE = 'Thanks — your message has been received.';

export async function createContactMessage(input: unknown): Promise<CreateContactMessageResult> {
  const result = CONTACT_FORM_SCHEMA.safeParse(input);

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return { isOk: false, fieldErrors };
  }

  if (isUpstreamConfigured()) {
    await fetchUpstream('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result.data),
    });
  }

  return { isOk: true, message: CONTACT_SUCCESS_MESSAGE };
}
