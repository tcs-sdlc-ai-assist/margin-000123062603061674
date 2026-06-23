/**
 * Reading session API hooks.
 *
 * Endpoints:
 *   GET  /api/library/{entry_id}/sessions
 *   POST /api/library/{entry_id}/sessions
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post } from './client';

/**
 * Build a query-string from the given params object, omitting falsy values.
 *
 * @param {Record<string, string | number | undefined>} params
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
 * Fetch reading sessions for a library entry (paginated).
 *
 * @param {string} entryId — library entry ID
 * @param {{ page?: number, page_size?: number }} [params]
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useSessions(entryId, params = {}, options = {}) {
  return useQuery({
    queryKey: ['sessions', entryId, params],
    queryFn: () =>
      get(`/api/library/${entryId}/sessions${buildQuery(params)}`),
    enabled: !!entryId,
    ...options,
  });
}

/**
 * Log a new reading session for a library entry.
 *
 * Invalidates both the sessions list and the library (current_page may change).
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useLogSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, ...data }) =>
      post(`/api/library/${entryId}/sessions`, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['sessions', variables.entryId],
      });
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}
