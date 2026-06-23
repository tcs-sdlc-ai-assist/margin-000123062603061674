/**
 * Reading goals API hooks.
 *
 * Endpoints:
 *   GET   /api/goals/{year}
 *   POST  /api/goals/{year}
 *   PATCH /api/goals/{year}
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, patch } from './client';

/**
 * Fetch the user's reading goal and progress for a given year.
 *
 * @param {number} year — 4-digit year (e.g. 2024)
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useGoal(year, options = {}) {
  return useQuery({
    queryKey: ['goals', year],
    queryFn: () => get(`/api/goals/${year}`),
    enabled: !!year,
    ...options,
  });
}

/**
 * Create a reading goal for a year.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useCreateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ year, ...data }) => post(`/api/goals/${year}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

/**
 * Update a reading goal (partial).
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ year, ...data }) => patch(`/api/goals/${year}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}
