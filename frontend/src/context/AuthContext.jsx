import React, { createContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { loginApi, registerApi, logoutApi } from '../api/auth';

/**
 * AuthContext — provides authentication state and actions to the component tree.
 */
export const AuthContext = createContext(null);

/**
 * AuthProvider — wraps children with authentication state management.
 *
 * State:
 *   - token:           JWT string or null
 *   - user:            user object or null (reserved for future profile fetch)
 *   - isAuthenticated: boolean derived from token presence
 *
 * Actions:
 *   - login(email, password)    — authenticates, stores token, updates state
 *   - register(email, password) — creates account, returns result (no auto-login)
 *   - logout()                  — clears token, resets state, notifies backend
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('authToken'));
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('authToken'));

  // ---- Actions ----

  const login = useCallback(async (email, password) => {
    const data = await loginApi(email, password);
    const accessToken = data.access_token;
    localStorage.setItem('authToken', accessToken);
    setToken(accessToken);
    setUser(null); // user profile can be fetched separately if needed
    setIsAuthenticated(true);
    return data;
  }, []);

  const register = useCallback(async (email, password) => {
    const data = await registerApi(email, password);
    return data;
  }, []);

  const logout = useCallback(() => {
    // Fire-and-forget server-side logout
    logoutApi().catch(() => {
      // Swallowing intentionally — we clear local state regardless.
    });
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // ---- Side-effects ----

  // Listen for the global 'auth:logout' event dispatched by the API client on 401.
  useEffect(() => {
    function handleForceLogout() {
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
    }

    window.addEventListener('auth:logout', handleForceLogout);
    return () => {
      window.removeEventListener('auth:logout', handleForceLogout);
    };
  }, []);

  // On mount, sync isAuthenticated with the token in localStorage.
  useEffect(() => {
    const stored = localStorage.getItem('authToken');
    if (stored) {
      setToken(stored);
      setIsAuthenticated(true);
    }
  }, []);

  // ---- Render ----

  const value = { token, user, isAuthenticated, login, logout, register };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
