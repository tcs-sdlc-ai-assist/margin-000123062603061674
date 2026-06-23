/**
 * Goodreads import API hooks.
 *
 * Endpoints:
 *   POST /api/import/goodreads          (multipart file upload)
 *   GET  /api/import/goodreads/{job_id} (poll import status)
 */

import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient, get } from './client';

/**
 * Upload a Goodreads CSV export for asynchronous import.
 *
 * The mutation accepts a `File` object. It sends the file as
 * `multipart/form-data` — Content-Type is intentionally omitted so the
 * browser sets the correct boundary automatically.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useImportGoodreads() {
  return useMutation({
    mutationFn: (file) => {
      const formData = new FormData();
      formData.append('file', file);

      return apiClient('/api/import/goodreads', {
        method: 'POST',
        headers: {
          // Explicitly remove the default JSON content-type so the browser
          // sets multipart/form-data with the correct boundary.
          'Content-Type': undefined,
        },
        body: formData,
      });
    },
  });
}

/**
 * Poll the status of a Goodreads import job.
 *
 * Automatically refetches every 2 seconds while the job status is
 * `"processing"`. Stops polling once the status changes to `"completed"`
 * or `"failed"`.
 *
 * @param {string | null} jobId — import job ID (query is disabled when falsy)
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useImportStatus(jobId, options = {}) {
  return useQuery({
    queryKey: ['import', 'goodreads', jobId],
    queryFn: () => get(`/api/import/goodreads/${jobId}`),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'processing' ? 2000 : false;
    },
    ...options,
  });
}
