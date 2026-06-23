/**
 * Statistics API hooks.
 *
 * Endpoint: GET /api/stats
 */

import { useQuery } from '@tanstack/react-query';
import { get } from './client';

/**
 * Build a query-string from the given params object, omitting falsy values.
 *
 * @param {Record<string, string | undefined>} params
 * @returns {string}
 */
function buildQuery(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

/**
 * Fetch aggregated reading statistics for the authenticated user.
 *
 * @param {{ from?: string, to?: string }} [params] — optional date range (ISO YYYY-MM-DD)
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useStats(params = {}, options = {}) {
  return useQuery({
    queryKey: ['stats', params],
    queryFn: () => get(`/api/stats${buildQuery(params)}`),
    ...options,
  });
}
