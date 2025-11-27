import api from './api';

export const tradeService = {
  async getTrades(params = {}) {
    const response = await api.get('/api/trades', { params });
    return response.data;
  },

  async getTrade(tradeId) {
    const response = await api.get(`/api/trades/${tradeId}`);
    return response.data;
  },

  async createTrade(data) {
    const response = await api.post('/api/trades', data);
    return response.data;
  },

  async getInstructions(params = {}) {
    const response = await api.get('/api/instructions', { params });
    return response.data;
  },

  async createInstruction(data) {
    const response = await api.post('/api/instructions', data);
    return response.data;
  },

  async getInstruction(instructionId) {
    const response = await api.get(`/api/instructions/${instructionId}`);
    return response.data;
  },

  async getInstructionStatus(instructionId) {
    const response = await api.get(`/api/instructions/${instructionId}/status`);
    return response.data;
  },
};

