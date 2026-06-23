/**
 * Highlights & quotes API hooks.
 *
 * Endpoints:
 *   GET    /api/library/{entry_id}/highlights
 *   POST   /api/library/{entry_id}/highlights
 *   PATCH  /api/library/{entry_id}/highlights/{highlight_id}
 *   DELETE /api/library/{entry_id}/highlights/{highlight_id}
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, patch, del } from './client';

/**
 * Fetch highlights for a library entry (paginated).
 *
 * @param {string} entryId — library entry ID
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useHighlights(entryId, options = {}) {
  return useQuery({
    queryKey: ['highlights', entryId],
    queryFn: () => get(`/api/library/${entryId}/highlights`),
    enabled: !!entryId,
    ...options,
  });
}

/**
 * Add a highlight / quote to a library entry.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useAddHighlight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, ...data }) =>
      post(`/api/library/${entryId}/highlights`, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['highlights', variables.entryId],
      });
    },
  });
}

/**
 * Edit an existing highlight.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useEditHighlight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, highlightId, ...data }) =>
      patch(
        `/api/library/${entryId}/highlights/${highlightId}`,
        data,
      ),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['highlights', variables.entryId],
      });
    },
  });
}

/**
 * Delete a highlight.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteHighlight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, highlightId }) =>
      del(`/api/library/${entryId}/highlights/${highlightId}`),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['highlights', variables.entryId],
      });
    },
  });
}
