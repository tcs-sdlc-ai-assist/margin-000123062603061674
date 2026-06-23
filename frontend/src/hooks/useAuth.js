import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Convenience hook to access the AuthContext value.
 *
 * @returns {{ token: string|null, user: object|null, isAuthenticated: boolean, login: Function, logout: Function, register: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
