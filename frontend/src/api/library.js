/**
 * Library entry API hooks.
 *
 * Endpoints:
 *   GET    /api/library
 *   POST   /api/library
 *   PATCH  /api/library/{entry_id}
 *   DELETE /api/library/{entry_id}
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, patch, del } from './client';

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
 * Fetch the authenticated user's library entries (paginated, filterable).
 *
 * @param {{ shelf?: string, tag?: string, q?: string, page?: number, page_size?: number }} [params]
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useLibrary(params = {}, options = {}) {
  return useQuery({
    queryKey: ['library', params],
    queryFn: () => get(`/api/library${buildQuery(params)}`),
    ...options,
  });
}

/**
 * Add a book to the user's library.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useAddBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => post('/api/library', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}

/**
 * Update a library entry (shelf, rating, note, tags, current_page).
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, ...data }) =>
      patch(`/api/library/${entryId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}

/**
 * Remove a book from the library (cascades to sessions & highlights).
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entryId) => del(`/api/library/${entryId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}
