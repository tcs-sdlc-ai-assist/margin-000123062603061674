/**
 * Year-in-Review API hooks.
 *
 * Endpoint: GET /api/year-in-review/{year}
 */

import { useQuery } from '@tanstack/react-query';
import { get } from './client';

/**
 * Fetch the user's year-in-review summary for a given year.
 *
 * @param {number} year — 4-digit year (e.g. 2024)
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useYearInReview(year, options = {}) {
  return useQuery({
    queryKey: ['yearInReview', year],
    queryFn: () => get(`/api/year-in-review/${year}`),
    enabled: !!year,
    ...options,
  });
}
