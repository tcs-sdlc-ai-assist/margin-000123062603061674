/**
 * Reminders API hooks.
 *
 * Endpoints:
 *   GET    /api/reminders
 *   POST   /api/reminders
 *   PATCH  /api/reminders
 *   DELETE /api/reminders
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, patch, del } from './client';

/**
 * Fetch the user's current reminder settings.
 *
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useReminder(options = {}) {
  return useQuery({
    queryKey: ['reminders'],
    queryFn: () => get('/api/reminders'),
    ...options,
  });
}

/**
 * Create a daily reading reminder.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useCreateReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => post('/api/reminders', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
}

/**
 * Update the user's reminder settings (partial).
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => patch('/api/reminders', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
}

/**
 * Delete the user's reminder.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => del('/api/reminders'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
}
