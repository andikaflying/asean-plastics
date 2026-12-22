import { type NextRequest } from 'next/server';
import { MIN_MOBILE_CLIENT_VERSION, MOBILE_FEATURE_FLAGS, MOBILE_TAB_ITEMS } from '@/constants/bff';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { respondMobile } from '@/server/bff/mobile/respond';
import type { MobileConfig } from '@/types/mobile-api';

export async function GET(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const config: MobileConfig = {
    minSupportedVersion: MIN_MOBILE_CLIENT_VERSION,
    featureFlags: { ...MOBILE_FEATURE_FLAGS },
    tabs: MOBILE_TAB_ITEMS.map((tab) => ({ ...tab })),
  };

  return respondMobile(config);
}
