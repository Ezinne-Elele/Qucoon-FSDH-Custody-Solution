import api from './api';

export const authService = {
  async login(email, password) {
    const response = await api.post('/api/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async verifyMFA(userId, token) {
    const response = await api.post('/api/auth/verify-mfa', { userId, token });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async setupMFA(userId) {
    const response = await api.post('/api/auth/setup-mfa', { userId });
    return response.data;
  },

  async resetPassword(email) {
    const response = await api.post('/api/auth/reset-password', { email });
    return response.data;
  },

  async changePassword(userId, oldPassword, newPassword) {
    const response = await api.post('/api/auth/change-password', {
      userId,
      oldPassword,
      newPassword,
    });
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken() {
    return localStorage.getItem('token');
  },
};

