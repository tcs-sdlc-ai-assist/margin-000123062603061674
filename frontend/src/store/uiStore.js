import { create } from 'zustand';

/**
 * useUIStore — global UI state for sidebar visibility and theme preference.
 *
 * @property {boolean} sidebarOpen   Whether the mobile sidebar is open.
 * @property {Function} toggleSidebar Toggles the sidebar open/closed.
 * @property {Function} setSidebarOpen Sets the sidebar to a specific state.
 * @property {string} theme          Current theme ('dark' | 'light').
 * @property {Function} toggleTheme  Toggles between dark and light themes.
 * @property {Function} setTheme     Sets the theme to a specific value.
 */
export const useUIStore = create((set) => ({
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  theme: 'dark',
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  setTheme: (theme) => set({ theme }),
}));
