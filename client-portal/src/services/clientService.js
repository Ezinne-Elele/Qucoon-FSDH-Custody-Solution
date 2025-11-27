import api from './api';

export const clientService = {
  async getClient(clientId) {
    const response = await api.get(`/api/clients/${clientId}`);
    return response.data;
  },

  async getClients(params = {}) {
    const response = await api.get('/api/clients', { params });
    return response.data;
  },

  async updateClient(clientId, data) {
    const response = await api.put(`/api/clients/${clientId}`, data);
    return response.data;
  },

  async getPortfolio(clientId, portfolioId) {
    const response = await api.get(`/api/clients/${clientId}/portfolios/${portfolioId}`);
    return response.data;
  },

  async getHoldings(clientId, params = {}) {
    const response = await api.get(`/api/clients/${clientId}/holdings`, { params });
    return response.data;
  },
};

