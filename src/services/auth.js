import { api } from './api';

export const AuthService = {
  /**
   * Submits user credentials and receives access token.
   * Refresh token cookie is set automatically.
   */
  async login(email, password) {
    const response = await api.post('/api/v1/auth/login', {
      email,
      password,
    });
    return response.data; // Returns { access_token: "..." }
  },

  /**
   * Registers a new user account.
   */
  async register(email, password, fullName) {
    const response = await api.post('/api/v1/auth/register', {
      email,
      password,
      full_name: fullName,
    });
    return response.data;
  },

  /**
   * Logs out the current session. Clears backend cookies.
   */
  async logout() {
    await api.post('/api/v1/auth/logout');
  },

  /**
   * Fetches current authenticated user profile.
   */
  async getMe() {
    const response = await api.get('/api/v1/auth/me');
    return response.data;
  },
};
