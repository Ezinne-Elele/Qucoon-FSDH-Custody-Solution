import api from './api';

export const auditService = {
  async getAuditLogs(params = {}) {
    const response = await api.get('/api/audit', { params });
    return response.data;
  },

  async getInstructionAudit(instructionId) {
    const response = await api.get(`/api/instructions/${instructionId}/audit`);
    return response.data;
  },

  async exportAuditLogs(format, filters) {
    const response = await api.post('/api/audit/export', { format, filters });
    return response.data;
  },
};

