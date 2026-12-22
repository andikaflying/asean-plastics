import { COOKIE_NAMES, HEADER_NAMES } from '@/constants/bff';
import { getBaseUrl } from '@/lib/get-base-url';
import type {
  ContactFormValues,
  ContactSubmitFieldErrors,
  ContactSubmitResult,
} from '@/types/contact';
import { getBrowserCookie } from '@/utils/browser-cookie';

export class ContactValidationError extends Error {
  fieldErrors: ContactSubmitFieldErrors;

  constructor(fieldErrors: ContactSubmitFieldErrors) {
    super('Contact form validation failed');
    this.name = 'ContactValidationError';
    this.fieldErrors = fieldErrors;
  }
}

export async function submitContactMessage(
  values: ContactFormValues,
): Promise<ContactSubmitResult> {
  const response = await fetch(`${getBaseUrl()}/api/contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [HEADER_NAMES.csrfToken]: getBrowserCookie(COOKIE_NAMES.csrfToken) ?? '',
    },
    body: JSON.stringify(values),
  });

  if (response.status === 422) {
    const { fieldErrors } = (await response.json()) as {
      fieldErrors: ContactSubmitFieldErrors;
    };
    throw new ContactValidationError(fieldErrors);
  }

  if (response.status === 429) {
    throw new Error('Too many submissions, please try again shortly');
  }

  if (!response.ok) {
    throw new Error('Failed to submit the contact form');
  }

  return response.json() as Promise<ContactSubmitResult>;
}
