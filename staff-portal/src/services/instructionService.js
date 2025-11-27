import api from './api';

export const instructionService = {
  async getInstructions(params = {}) {
    const response = await api.get('/api/instructions', { params });
    return response.data;
  },

  async getInstruction(instructionId) {
    const response = await api.get(`/api/instructions/${instructionId}`);
    return response.data;
  },

  async createInstruction(data) {
    const response = await api.post('/api/instructions', data);
    return response.data;
  },

  async submitInstruction(instructionId, comments) {
    const response = await api.post(`/api/instructions/${instructionId}/submit`, { comments });
    return response.data;
  },

  async approveInstruction(instructionId, comments) {
    const response = await api.post(`/api/instructions/${instructionId}/approve`, { comments });
    return response.data;
  },

  async rejectInstruction(instructionId, reason) {
    const response = await api.post(`/api/instructions/${instructionId}/reject`, { reason });
    return response.data;
  },

  async completeInstruction(instructionId) {
    const response = await api.post(`/api/instructions/${instructionId}/complete`);
    return response.data;
  },
};


