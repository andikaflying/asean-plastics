import { NextResponse, type NextRequest } from 'next/server';
import {
  HEADER_NAMES,
  MIN_MOBILE_CLIENT_VERSION,
  MOBILE_API_PREFIX,
  MOBILE_API_VERSION,
  MOBILE_PLATFORMS,
} from '@/constants/bff';
import { compareSemver } from '@/utils/compare-semver';
import type { MobileApiError } from '@/types/mobile-api';

const CONFIG_PATH = `${MOBILE_API_PREFIX}/${MOBILE_API_VERSION}/config`;
const VERSIONED_PATH_PATTERN = /^\/api\/mobile\/v\d+(\/|$)/;

function rejectMobileClient(code: string, message: string, status: number) {
  return NextResponse.json<MobileApiError>({ error: { code, message } }, { status });
}

/** `/api/mobile/x` → `/api/mobile/v1/x`; already-versioned paths return `null`. */
export function getVersionedMobilePath(pathname: string): string | null {
  if (VERSIONED_PATH_PATTERN.test(pathname)) return null;

  return `${MOBILE_API_PREFIX}/${MOBILE_API_VERSION}${pathname.slice(MOBILE_API_PREFIX.length)}`;
}

/**
 * Requires a known platform on every call, and a supported app version on
 * everything except `/config` — an outdated app must still be able to read
 * the config that tells it to upgrade.
 */
export function validateMobileClient(request: NextRequest): NextResponse | null {
  const platform = request.headers.get(HEADER_NAMES.clientPlatform);
  if (!platform || !(MOBILE_PLATFORMS as readonly string[]).includes(platform)) {
    return rejectMobileClient(
      'INVALID_PLATFORM',
      `${HEADER_NAMES.clientPlatform} must be one of: ${MOBILE_PLATFORMS.join(', ')}`,
      400,
    );
  }

  const { pathname } = request.nextUrl;
  const effectivePath = getVersionedMobilePath(pathname) ?? pathname;
  if (effectivePath === CONFIG_PATH) return null;

  const version = request.headers.get(HEADER_NAMES.clientVersion);
  const comparison = version ? compareSemver(version, MIN_MOBILE_CLIENT_VERSION) : null;
  if (comparison === null) {
    return rejectMobileClient(
      'INVALID_CLIENT_VERSION',
      `${HEADER_NAMES.clientVersion} must be a major.minor.patch version`,
      400,
    );
  }

  if (comparison < 0) {
    return rejectMobileClient(
      'UPGRADE_REQUIRED',
      `Please update the app to version ${MIN_MOBILE_CLIENT_VERSION} or later`,
      426,
    );
  }

  return null;
}
