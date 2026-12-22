import { type NextRequest } from 'next/server';
import {
  FORMAT_TYPE_OPTIONS,
  GEOGRAPHY_OPTIONS,
  LANGUAGE_OPTIONS,
  PUBLICATION_YEAR_MAX,
  PUBLICATION_YEAR_MIN,
  RESOURCE_TYPE_OPTIONS,
  SORT_OPTIONS,
  THEMATIC_AREA_OPTIONS,
} from '@/constants/knowledge-hub';
import { applyMockRequestBehavior } from '@/lib/mock-request';
import { respondMobile } from '@/server/bff/mobile/respond';
import type { MobileLibraryFilters } from '@/types/mobile-api';

export async function GET(request: NextRequest) {
  const mockResponse = await applyMockRequestBehavior(request);
  if (mockResponse) return mockResponse;

  const filters: MobileLibraryFilters = {
    types: RESOURCE_TYPE_OPTIONS,
    themes: THEMATIC_AREA_OPTIONS,
    geographies: GEOGRAPHY_OPTIONS,
    formats: FORMAT_TYPE_OPTIONS,
    languages: LANGUAGE_OPTIONS,
    sortOrders: SORT_OPTIONS,
    yearRange: { min: PUBLICATION_YEAR_MIN, max: PUBLICATION_YEAR_MAX },
  };

  return respondMobile(filters);
}
