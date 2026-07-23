import { useCallback } from 'react';
import { useAuthStore } from './authStore';
import { AuthService } from '../../services/auth';
import { api } from '../../services/api';

export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);
  const setError = useAuthStore((state) => state.setError);
  const logoutStore = useAuthStore((state) => state.logout);

  /**
   * Restores session on app startup by triggering silent token rotation.
   */
  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch refreshed access token using HTTP-Only refresh cookie
      const refreshResponse = await api.post('/api/v1/auth/refresh');
      const { access_token } = refreshResponse.data;
      setAccessToken(access_token);

      // 2. Fetch user profile
      const userProfile = await AuthService.getMe();
      setUser(userProfile);
    } catch (err) {
      console.log('No active session resolved during bootstrap.');
      logoutStore();
    } finally {
      setLoading(false);
    }
  }, [setAccessToken, setUser, setLoading, setError, logoutStore]);

  /**
   * Logs in a user.
   */
  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);
      try {
        const data = await AuthService.login(email, password);
        setAccessToken(data.access_token);

        const profile = await AuthService.getMe();
        setUser(profile);
        return true;
      } catch (err) {
        const errMsg = err.response?.data?.error?.message || 'Login failed.';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [setAccessToken, setUser, setLoading, setError]
  );

  /**
   * Registers a new user.
   */
  const register = useCallback(
    async (email, password, fullName) => {
      setLoading(true);
      setError(null);
      try {
        await AuthService.register(email, password, fullName);
        // Automatically login registered user
        return await login(email, password);
      } catch (err) {
        const errMsg = err.response?.data?.error?.message || 'Registration failed.';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [login, setLoading, setError]
  );

  /**
   * Logs out the current user.
   */
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await AuthService.logout();
    } catch (err) {
      console.error('Logout API failure:', err);
    } finally {
      logoutStore();
      setLoading(false);
    }
  }, [logoutStore, setLoading]);

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    bootstrap,
    login,
    register,
    logout,
  };
};
