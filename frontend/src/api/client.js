/**
 * Base API client — thin fetch wrapper with auth, error handling, and
 * convenience methods for every HTTP verb the app uses.
 *
 * All paths are relative to the versioned API root (no trailing slashes).
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Core fetch wrapper.
 *
 * @param {string} endpoint  — path starting with `/`, e.g. `/api/auth/login`
 * @param {RequestInit & { data?: unknown }} options — fetch options; `data`
 *   is JSON-serialised into `body` automatically.
 * @returns {Promise<unknown>} parsed JSON body (or `null` for 204 No Content)
 */
export async function apiClient(endpoint, options = {}) {
  const token = localStorage.getItem('authToken');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  // Allow callers to pass `data` for convenience; serialise it into `body`.
  if (options.data !== undefined && config.body === undefined) {
    config.body = JSON.stringify(options.data);
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);

  // --- 204 No Content — nothing to parse ---
  if (response.status === 204) {
    return null;
  }

  // --- 401 Unauthorized — clear auth state globally ---
  if (response.status === 401) {
    localStorage.removeItem('authToken');
    window.dispatchEvent(new CustomEvent('auth:logout'));
    const errorBody = await response.json().catch(() => ({}));
    const message =
      errorBody?.error?.message || errorBody?.message || 'Unauthorized';
    throw new Error(message);
  }

  // --- Other errors ---
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message =
      errorBody?.error?.message ||
      errorBody?.message ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  // --- Success ---
  return response.json();
}

/**
 * GET helper.
 * @param {string} endpoint
 * @returns {Promise<unknown>}
 */
export function get(endpoint) {
  return apiClient(endpoint, { method: 'GET' });
}

/**
 * POST helper.
 * @param {string} endpoint
 * @param {unknown} data
 * @returns {Promise<unknown>}
 */
export function post(endpoint, data) {
  return apiClient(endpoint, { method: 'POST', body: JSON.stringify(data) });
}

/**
 * PATCH helper.
 * @param {string} endpoint
 * @param {unknown} data
 * @returns {Promise<unknown>}
 */
export function patch(endpoint, data) {
  return apiClient(endpoint, { method: 'PATCH', body: JSON.stringify(data) });
}

/**
 * DELETE helper.
 * @param {string} endpoint
 * @returns {Promise<unknown>}
 */
export function del(endpoint) {
  return apiClient(endpoint, { method: 'DELETE' });
}
