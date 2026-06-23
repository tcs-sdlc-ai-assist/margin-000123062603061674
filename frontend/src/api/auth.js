/**
 * Auth API functions — login, register, logout.
 *
 * Paths match the API contract (no trailing slashes):
 *   POST /api/auth/login
 *   POST /api/auth/register
 *   POST /api/auth/logout
 */

import { post } from './client';

/**
 * Authenticate a user and receive an access token.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ access_token: string, token_type: string }>}
 */
export async function loginApi(email, password) {
  return post('/api/auth/login', { email, password });
}

/**
 * Register a new user account.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ id: string, email: string }>}
 */
export async function registerApi(email, password) {
  return post('/api/auth/register', { email, password });
}

/**
 * Log out the current user (server-side acknowledgement).
 *
 * @returns {Promise<{ message: string }>}
 */
export async function logoutApi() {
  return post('/api/auth/logout', {});
}
