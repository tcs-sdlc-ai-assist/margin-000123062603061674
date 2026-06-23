/**
 * Book search API hooks.
 *
 * Endpoint: GET /api/books/search
 */

import { useQuery } from '@tanstack/react-query';
import { get } from './client';

/**
 * Search for books via the backend aggregator (Open Library / Google Books).
 *
 * @param {string} query — search term (title, author, ISBN)
 * @param {object} [options] — additional useQuery options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useSearchBooks(query, options = {}) {
  return useQuery({
    queryKey: ['books', 'search', query],
    queryFn: () => get(`/api/books/search?q=${encodeURIComponent(query)}`),
    enabled: !!query,
    ...options,
  });
}
