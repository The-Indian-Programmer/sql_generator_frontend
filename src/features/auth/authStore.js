import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  // Authentication State
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true, // Default loading state for app bootstrapping
  lastRefreshAt: null,
  error: null,

  // Setters & Actions
  setAccessToken: (token) =>
    set({
      accessToken: token,
      isAuthenticated: !!token,
      lastRefreshAt: Date.now(),
      error: null,
    }),

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      error: null,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  logout: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      lastRefreshAt: null,
      error: null,
    }),
}));
