/**
 * Shelves API hooks.
 *
 * Endpoints:
 *   GET    /api/shelves
 *   POST   /api/shelves
 *   PATCH  /api/shelves/{shelf_id}
 *   DELETE /api/shelves/{shelf_id}
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, patch, del } from './client';

/**
 * Fetch all shelves for the authenticated user (default + custom).
 *
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useShelves(options = {}) {
  return useQuery({
    queryKey: ['shelves'],
    queryFn: () => get('/api/shelves'),
    ...options,
  });
}

/**
 * Create a custom shelf.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useCreateShelf() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => post('/api/shelves', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shelves'] });
    },
  });
}

/**
 * Rename a custom shelf.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useRenameShelf() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ shelfId, ...data }) =>
      patch(`/api/shelves/${shelfId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shelves'] });
    },
  });
}

/**
 * Delete a custom shelf (books moved to "Want to Read").
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteShelf() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (shelfId) => del(`/api/shelves/${shelfId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shelves'] });
    },
  });
}
